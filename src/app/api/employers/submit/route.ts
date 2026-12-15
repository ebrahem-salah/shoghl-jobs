import { NextRequest, NextResponse } from 'next/server';
import { dbConnect } from '@/lib/dbConnect';
import Job from '@/models/Job';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
  try {
    // 1. Rate Limit protection (max 8 job submissions per 15 mins per IP)
    const clientIp = getClientIp(req);
    const rate = await checkRateLimit(`employer_submit_${clientIp}`, {
      intervalMs: 15 * 60 * 1000,
      maxRequests: 8,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: `تم إرسال عدة طلبات متتالية. يرجى الانتظار ${rate.resetInSeconds} ثانية ثم المحاولة مجدداً.`,
        },
        { status: 429 }
      );
    }

    await dbConnect();
    const body = await req.json();

    const title = (body.title || '').trim();
    const company = (body.company || '').trim();
    const category = (body.category || '').trim();
    const city = (body.city || '').trim();
    const district = (body.district || '').trim();
    const description = (body.description || '').trim();
    const emailContact = (body.emailContact || '').trim();
    const whatsappContact = (body.whatsappContact || '').trim();

    if (!title || !company || !category || !city || !description) {
      return NextResponse.json(
        {
          success: false,
          message: 'يرجى استكمال كافة الحقول الأساسية (اسم الشركة، المسمى الوظيفي، التخصص، المحافظة، والوصف).',
        },
        { status: 400 }
      );
    }

    if (!emailContact && !whatsappContact) {
      return NextResponse.json(
        {
          success: false,
          message: 'يرجى إدخال وسيلة تواصل واحدة على الأقل لاستلام طلبات المتقدمين (إيميل HR أو رقم واتساب الشركة).',
        },
        { status: 400 }
      );
    }

    const prefix = category.includes('مدارس')
      ? 'EDU'
      : category.includes('بنوك') || category.includes('برمجة')
      ? 'CORP'
      : city === 'السويس'
      ? 'SUEZ'
      : 'EMP';

    const code = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    const baseSlug = (title + '-' + company)
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = `${baseSlug || 'job'}-${Date.now().toString().slice(-4)}`;

    const companyLogo = category.includes('مدارس')
      ? '🎓'
      : category.includes('بنوك')
      ? '🏦'
      : category.includes('برمجة')
      ? '💻'
      : category.includes('رعاية صحية')
      ? '🏥'
      : category.includes('فنادق')
      ? '🏨'
      : '🏢';

    const requirements = Array.isArray(body.requirements)
      ? body.requirements.filter(Boolean)
      : typeof body.requirementsText === 'string'
      ? body.requirementsText
          .split('\n')
          .map((s: string) => s.trim())
          .filter(Boolean)
      : [];

    const benefits = Array.isArray(body.benefits)
      ? body.benefits.filter(Boolean)
      : typeof body.benefitsText === 'string'
      ? body.benefitsText
          .split('\n')
          .map((s: string) => s.trim())
          .filter(Boolean)
      : [];

    const newJob = await Job.create({
      code,
      title,
      slug,
      company,
      companyLogo,
      category,
      city,
      district,
      type: body.type || 'دوام كامل',
      experienceLevel: body.experienceLevel || 'متوسط',
      salaryMin: Number(body.salaryMin) || 0,
      salaryMax: Number(body.salaryMax) || 0,
      currency: body.currency || 'ج.م',
      hideSalary: Boolean(body.hideSalary),
      description,
      requirements,
      benefits,
      whatsappContact,
      emailContact,
      source: 'web',
      status: 'pending', // Pending admin review before going live
      featured: false,
      urgent: Boolean(body.urgent),
    });

    return NextResponse.json(
      {
        success: true,
        message: 'تم استلام إعلان الوظيفة بنجاح! ستتم مراجعته ونشره مجاناً عبر الموقع والقنوات خلال دقائق.',
        job: {
          code: newJob.code,
          title: newJob.title,
          company: newJob.company,
          status: newJob.status,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[Employer Submit Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'حدث خطأ أثناء إرسال الوظيفة، يرجى المحاولة لاحقاً.' },
      { status: 500 }
    );
  }
}
