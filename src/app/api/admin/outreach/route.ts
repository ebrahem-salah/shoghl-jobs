import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbConnect } from '@/lib/dbConnect';
import Company from '@/models/Company';
import Job from '@/models/Job';
import { INITIAL_COMPANIES } from '@/lib/seedCompanies';
import { sendCompanyOutreachEmail } from '@/lib/email';
import { broadcastJobToFacebook } from '@/lib/facebookSender';
import { broadcastJobToTelegram } from '@/lib/telegramSender';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'غير مصرح لك بالوصول (يتطلب صلاحية مدير).' },
        { status: 403 }
      );
    }

    await dbConnect();

    // Ensure companies seed is present
    const count = await Company.countDocuments();
    if (count === 0) {
      await Company.insertMany(INITIAL_COMPANIES);
    }

    const [companies, pendingJobs] = await Promise.all([
      Company.find().sort({ featured: -1, openJobsCount: -1 }).lean(),
      Job.find({ status: 'pending' }).sort({ createdAt: -1 }).lean(),
    ]);

    return NextResponse.json({
      success: true,
      companies,
      pendingJobs,
    });
  } catch (error: any) {
    console.error('[Admin Outreach GET Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'خطأ في جلب بيانات الشركات والوظائف المعلقة.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== 'admin') {
      return NextResponse.json(
        { success: false, message: 'غير مصرح لك بالوصول (يتطلب صلاحية مدير).' },
        { status: 403 }
      );
    }

    await dbConnect();
    const body = await req.json();
    const { action } = body;

    // 1. Invite single company or custom email
    if (action === 'invite_company' || action === 'invite_custom') {
      const email = (body.email || '').trim();
      const companyName = (body.companyName || '').trim();

      if (!email || !companyName) {
        return NextResponse.json(
          { success: false, message: 'يرجى توفير اسم الشركة والبريد الإلكتروني.' },
          { status: 400 }
        );
      }

      const emailRes = await sendCompanyOutreachEmail(email, companyName);
      if (!emailRes.success) {
        return NextResponse.json(
          { success: false, message: emailRes.error || 'فشل إرسال الإيميل للشركة.' },
          { status: 500 }
        );
      }

      const modeNotice = (emailRes as any).testMode
        ? ' (وضع المعاينة لأن إعدادات SMTP غير مفعلة بعد في .env)'
        : '';

      return NextResponse.json({
        success: true,
        message: `تم إرسال دعوة النشر المجاني بنجاح إلى ${companyName} (${email})${modeNotice}`,
        testMode: Boolean((emailRes as any).testMode),
      });
    }

    // 2. Approve and publish a pending employer job
    if (action === 'approve_job') {
      const { jobId, broadcast = true } = body;
      const job = await Job.findById(jobId);

      if (!job) {
        return NextResponse.json(
          { success: false, message: 'الوظيفة غير موجودة.' },
          { status: 404 }
        );
      }

      job.status = 'active';
      await job.save();

      let broadcastMsg = '';
      if (broadcast) {
        try {
          const [tgRes, fbRes] = await Promise.all([
            broadcastJobToTelegram(job),
            broadcastJobToFacebook(job),
          ]);
          const channels = [];
          if (tgRes.success) channels.push('تليجرام');
          if (fbRes.success) channels.push('فيسبوك');
          if (channels.length > 0) {
            broadcastMsg = ` وتم بثها تلقائياً عبر: ${channels.join(' و ')}.`;
          }
        } catch (err) {
          console.error('[Approve Job Broadcast Error]:', err);
        }
      }

      return NextResponse.json({
        success: true,
        message: `تمت الموافقة ونشر الوظيفة #${job.code} على الموقع بنجاح${broadcastMsg}`,
      });
    }

    // 3. Reject/Close a pending job
    if (action === 'reject_job') {
      const { jobId } = body;
      const job = await Job.findByIdAndUpdate(jobId, { status: 'closed' }, { new: true });
      if (!job) {
        return NextResponse.json(
          { success: false, message: 'الوظيفة غير موجودة.' },
          { status: 404 }
        );
      }
      return NextResponse.json({
        success: true,
        message: `تم رفض وإغلاق الإعلان #${job.code}.`,
      });
    }

    return NextResponse.json(
      { success: false, message: 'إجراء غير معروف.' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('[Admin Outreach POST Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشلت العملية.' },
      { status: 500 }
    );
  }
}
