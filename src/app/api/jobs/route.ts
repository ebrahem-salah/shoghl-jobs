import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Job from '@/models/Job';
import { INITIAL_JOBS } from '@/lib/seedJobs';
import { broadcastJobToWhatsAppGroup } from '@/lib/whatsappSender';
import { broadcastJobToFacebook } from '@/lib/facebookSender';
import { broadcastJobToTelegram } from '@/lib/telegramSender';
import { normalizeWhatsAppNumber, ABROAD_CITIES } from '@/lib/jobHelpers';
import { getSessionUser } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import { randomInt } from 'crypto';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    // Seed initial jobs only if the collection is empty
    const totalCount = await Job.countDocuments();
    if (totalCount === 0) {
      await Job.insertMany(INITIAL_JOBS);
    }

    // Auto-archive expired jobs older than 30 days to keep listings fresh
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    await Job.updateMany(
      { status: 'active', createdAt: { $lt: thirtyDaysAgo } },
      { $set: { status: 'closed' } }
    );

    const { searchParams } = new URL(req.url);
    const keyword = searchParams.get('keyword');
    const city = searchParams.get('city');
    const district = searchParams.get('district');
    const category = searchParams.get('category');
    const type = searchParams.get('type');
    const companySlug = searchParams.get('companySlug');
    const minSalary = searchParams.get('minSalary');
    const featured = searchParams.get('featured');
    const abroad = searchParams.get('abroad');

    const filter: any = { status: 'active' };
    const andClauses: any[] = [];

    if (abroad === 'true') {
      andClauses.push({
        $or: [
          { city: { $in: [...ABROAD_CITIES] } },
          { type: 'عن بُعد / Remote' },
          { district: { $regex: 'فرص سفر|توظيف دولي', $options: 'i' } },
          { title: { $regex: 'قبرص|السعودية|الإمارات|قطر|الكويت|ألمانيا|اليونان|إيطاليا|عن بُعد عالمي', $options: 'i' } },
        ],
      });
      andClauses.push({
        $or: [
          { applicationLink: { $nin: ['', null] } },
          { emailContact: { $nin: ['', null] } },
          { whatsappContact: { $nin: ['', null] } },
        ],
      });
    }

    if (keyword) {
      andClauses.push({
        $or: [
          { title: { $regex: keyword, $options: 'i' } },
          { company: { $regex: keyword, $options: 'i' } },
          { description: { $regex: keyword, $options: 'i' } },
          { district: { $regex: keyword, $options: 'i' } },
        ],
      });
    }

    if (andClauses.length > 0) {
      filter.$and = andClauses;
    }

    if (companySlug) {
      filter.companySlug = companySlug;
    }

    if (district && district !== 'all') {
      filter.district = { $regex: district, $options: 'i' };
    }

    if (city && city !== 'all') {
      filter.city = city;
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (type && type !== 'all') {
      filter.type = type;
    }

    if (minSalary && Number(minSalary) > 0) {
      filter.salaryMax = { $gte: Number(minSalary) };
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    const jobs = await Job.find(filter).sort({ featured: -1, createdAt: -1 });

    return NextResponse.json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'فشل جلب الوظائف' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const rl = await checkRateLimit(`jobs_post_${getClientIp(req)}`, { intervalMs: 15 * 60_000, maxRequests: 8 });
    if (!rl.allowed) {
      return NextResponse.json({ success: false, message: 'تم تجاوز الحد المسموح، حاول لاحقاً.' }, { status: 429 });
    }
    const session = await getSessionUser();
    const isAdmin = session?.role === 'admin';
    await dbConnect();
    const body = await req.json();

    const whatsappContact = normalizeWhatsAppNumber(body.whatsappContact);
    const emailContact = (body.emailContact || '').trim();

    if (!body.title || !body.company || !body.category || !body.city || (!whatsappContact && !emailContact)) {
      return NextResponse.json(
        { success: false, message: 'يرجى استكمال الحقول الأساسية وإضافة رقم واتساب أو إيميل الشركة للتقديم' },
        { status: 400 }
      );
    }

    const code = `JOB-${randomInt(100000, 999999)}`;
    const baseSlug = (body.title + '-' + body.city)
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const newJob = await Job.create({
      code,
      title: body.title,
      slug,
      company: body.company,
      companySlug: isAdmin ? (body.companySlug || '') : '',
      companyLogo: body.companyLogo || '🏢',
      category: body.category,
      city: body.city,
      district: body.district || '',
      type: body.type || 'دوام كامل',
      experienceLevel: body.experienceLevel || 'متوسط',
      salaryMin: Number(body.salaryMin) || 0,
      salaryMax: Number(body.salaryMax) || 0,
      currency: body.currency || 'ج.م',
      hideSalary: Boolean(body.hideSalary),
      description: body.description || 'لم يتم إضافة وصف مفصل',
      requirements: Array.isArray(body.requirements) ? body.requirements : [],
      benefits: Array.isArray(body.benefits) ? body.benefits : [],
      whatsappContact,
      emailContact,
      source: 'web',
      status: isAdmin ? 'active' : 'pending',
      featured: false,
      urgent: Boolean(body.urgent),
    });

    // Broadcast only for admin-published jobs; everyone else goes through review.
    if (isAdmin) {
      broadcastJobToWhatsAppGroup(newJob).catch((err) => console.error('[Auto WhatsApp Broadcast Failed]:', err));
      broadcastJobToFacebook(newJob).catch((err) => console.error('[Auto Facebook Broadcast Failed]:', err));
      broadcastJobToTelegram(newJob).catch((err) => console.error('[Auto Telegram Broadcast Failed]:', err));
    }

    return NextResponse.json({
      success: true,
      message: isAdmin ? 'تم إضافة الوظيفة بنجاح ونشرها!' : 'تم استلام الوظيفة وستظهر بعد المراجعة.',
      job: newJob,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'فشل إضافة الوظيفة' },
      { status: 500 }
    );
  }
}
