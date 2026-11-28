import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Job from '@/models/Job';
import Company from '@/models/Company';
import { INITIAL_COMPANIES } from '@/lib/seedCompanies';
import { INITIAL_JOBS } from '@/lib/seedJobs';

export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    // Auto-seed if needed
    const compCount = await Company.countDocuments();
    if (compCount === 0) {
      await Company.insertMany(INITIAL_COMPANIES);
    }
    const jobCount = await Job.countDocuments();
    if (jobCount === 0) {
      await Job.insertMany(INITIAL_JOBS);
    }

    const { searchParams } = new URL(req.url);
    const q = (searchParams.get('q') || searchParams.get('query') || '').trim();

    if (!q) {
      // Return top featured recommendations if no query
      const [topCompanies, topJobs] = await Promise.all([
        Company.find({ featured: true }).limit(5).select('name nameEn slug logo industry district city openJobsCount verified'),
        Job.find({ status: 'active', featured: true }).limit(5).select('title slug company companySlug companyLogo city district salaryMin salaryMax currency type'),
      ]);

      return NextResponse.json({
        success: true,
        query: '',
        companies: topCompanies,
        jobs: topJobs,
        totalCompanies: topCompanies.length,
        totalJobs: topJobs.length,
      });
    }

    const safeRegex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');

    const [companies, jobs] = await Promise.all([
      Company.find({
        $or: [
          { name: safeRegex },
          { nameEn: safeRegex },
          { industry: safeRegex },
          { district: safeRegex },
          { city: safeRegex },
          { description: safeRegex },
        ],
      })
        .limit(6)
        .select('name nameEn slug logo industry district city openJobsCount verified viewsCount'),

      Job.find({
        status: 'active',
        $or: [
          { title: safeRegex },
          { company: safeRegex },
          { category: safeRegex },
          { district: safeRegex },
          { city: safeRegex },
          { description: safeRegex },
        ],
      })
        .limit(8)
        .select('title slug company companySlug companyLogo city district salaryMin salaryMax currency type category urgent featured'),
    ]);

    return NextResponse.json({
      success: true,
      query: q,
      companies,
      jobs,
      totalCompanies: companies.length,
      totalJobs: jobs.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'حدث خطأ أثناء البحث' },
      { status: 500 }
    );
  }
}
