import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Company from '@/models/Company';
import Job from '@/models/Job';
import { INITIAL_COMPANIES } from '@/lib/seedCompanies';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    // Ensure companies seed is present
    const count = await Company.countDocuments();
    if (count === 0) {
      await Company.insertMany(INITIAL_COMPANIES);
    } else {
      // Upsert to ensure all initial companies exist
      for (const comp of INITIAL_COMPANIES) {
        await Company.updateOne(
          { slug: comp.slug },
          { $setOnInsert: comp },
          { upsert: true }
        );
      }
    }

    const { searchParams } = new URL(req.url);
    const keyword = searchParams.get('keyword') || searchParams.get('q');
    const district = searchParams.get('district');
    const industry = searchParams.get('industry');
    const featured = searchParams.get('featured');

    const filter: any = {};

    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { nameEn: { $regex: keyword, $options: 'i' } },
        { industry: { $regex: keyword, $options: 'i' } },
        { district: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
      ];
    }

    if (district && district !== 'all') {
      filter.district = { $regex: district, $options: 'i' };
    }

    if (industry && industry !== 'all') {
      filter.industry = industry;
    }

    if (featured === 'true') {
      filter.featured = true;
    }

    const companies = await Company.find(filter).sort({ featured: -1, openJobsCount: -1, createdAt: -1 });

    // Dynamically calculate openJobsCount for each company
    const companiesWithCount = await Promise.all(
      companies.map(async (comp) => {
        const jobsCount = await Job.countDocuments({
          status: 'active',
          $or: [
            { companySlug: comp.slug },
            { company: { $regex: comp.name, $options: 'i' } },
          ],
        });
        const compObj = comp.toObject();
        compObj.openJobsCount = jobsCount;
        return compObj;
      })
    );

    return NextResponse.json({
      success: true,
      count: companiesWithCount.length,
      companies: companiesWithCount,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'فشل جلب قائمة الشركات' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    if (!body.name || !body.industry || !body.district || !body.whatsapp || !body.email) {
      return NextResponse.json(
        { success: false, message: 'يرجى استكمال البيانات الأساسية للشركة' },
        { status: 400 }
      );
    }

    const baseSlug = (body.nameEn || body.name)
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const newCompany = await Company.create({
      name: body.name,
      nameEn: body.nameEn || '',
      slug,
      logo: body.logo || '🏢',
      industry: body.industry,
      city: body.city || 'السويس',
      district: body.district,
      address: body.address || `${body.district}، السويس`,
      phone: body.phone || '',
      whatsapp: body.whatsapp,
      email: body.email,
      website: body.website || '',
      description: body.description || `شركة ومؤسسة رائدة في ${body.industry} بمحافظة السويس.`,
      employeesCount: body.employeesCount || '+50 موظف',
      foundedYear: Number(body.foundedYear) || new Date().getFullYear(),
      verified: true,
      featured: false,
    });

    return NextResponse.json({
      success: true,
      message: 'تم إضافة بيانات الشركة بنجاح',
      company: newCompany,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'فشل إضافة الشركة' },
      { status: 500 }
    );
  }
}
