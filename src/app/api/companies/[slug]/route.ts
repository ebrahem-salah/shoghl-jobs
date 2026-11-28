import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Company from '@/models/Company';
import Job from '@/models/Job';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    const { slug } = await params;

    const company = await Company.findOne({ slug });

    if (!company) {
      return NextResponse.json(
        { success: false, message: 'الشركة غير موجودة' },
        { status: 404 }
      );
    }

    // Increment views
    await Company.updateOne({ slug }, { $inc: { viewsCount: 1 } });

    // Fetch related active jobs for this company
    const jobs = await Job.find({
      status: 'active',
      $or: [
        { companySlug: slug },
        { company: { $regex: company.name, $options: 'i' } },
      ],
    }).sort({ createdAt: -1 });

    const companyObj = company.toObject();
    companyObj.openJobsCount = jobs.length;

    return NextResponse.json({
      success: true,
      company: companyObj,
      jobs,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'حدث خطأ أثناء جلب بيانات الشركة' },
      { status: 500 }
    );
  }
}
