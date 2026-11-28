import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Job from '@/models/Job';
import {
  broadcastJobToWhatsAppGroup,
  formatJobWhatsAppMessage,
} from '@/lib/whatsappSender';
import {
  broadcastJobToFacebook,
  formatJobFacebookPost,
} from '@/lib/facebookSender';
import {
  broadcastJobToTelegram,
  formatJobTelegramMessage,
} from '@/lib/telegramSender';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();

    const { code, slug, jobId, test, channels = ['whatsapp', 'facebook', 'telegram'] } = body;

    // Test mode: format a dummy job to preview the exact messages for both channels
    if (test) {
      const dummyJob = {
        code: 'TEST-101',
        title: 'مهندس صيانة ميكانيكية وهيدروليك مصانع الدرفلة',
        slug: 'mechanical-maintenance-engineer-suez-steel',
        company: 'شركة السويس للصلب',
        city: 'السويس',
        district: 'منطقة عتاقة الصناعية',
        salaryMin: 16000,
        salaryMax: 24000,
        currency: 'ج.م',
        hideSalary: false,
        type: 'دوام كامل',
        requirements: [
          'بكالوريوس هندسة ميكانيكية',
          'خبرة بمصانع الدرفلة والصناعات الثقيلة',
        ],
      };

      const whatsappPreview = formatJobWhatsAppMessage(dummyJob);
      const facebookPreview = formatJobFacebookPost(dummyJob);
      const telegramPreview = formatJobTelegramMessage(dummyJob);

      let whatsappResult = null;
      let facebookResult = null;
      let telegramResult = null;

      if (channels.includes('whatsapp')) {
        whatsappResult = await broadcastJobToWhatsAppGroup(dummyJob);
      }
      if (channels.includes('facebook')) {
        facebookResult = await broadcastJobToFacebook(dummyJob);
      }
      if (channels.includes('telegram')) {
        telegramResult = await broadcastJobToTelegram(dummyJob);
      }

      return NextResponse.json({
        success: true,
        previews: {
          whatsapp: whatsappPreview,
          facebook: facebookPreview,
          telegram: telegramPreview,
        },
        results: {
          whatsapp: whatsappResult,
          facebook: facebookResult,
          telegram: telegramResult,
        },
      });
    }

    // Find the requested job in DB
    const filter: any = {};
    if (code) filter.code = code;
    else if (slug) filter.slug = slug;
    else if (jobId) filter._id = jobId;
    else {
      return NextResponse.json(
        { success: false, message: 'يرجى تحديد كود الوظيفة أو الرابط (code / slug / jobId)' },
        { status: 400 }
      );
    }

    const job = await Job.findOne(filter);
    if (!job) {
      return NextResponse.json(
        { success: false, message: 'الوظيفة غير موجودة' },
        { status: 404 }
      );
    }

    const whatsappPreview = formatJobWhatsAppMessage(job);
    const facebookPreview = formatJobFacebookPost(job);
    const telegramPreview = formatJobTelegramMessage(job);

    let whatsappResult = null;
    let facebookResult = null;
    let telegramResult = null;

    if (channels.includes('whatsapp')) {
      whatsappResult = await broadcastJobToWhatsAppGroup(job);
    }
    if (channels.includes('facebook')) {
      facebookResult = await broadcastJobToFacebook(job);
    }
    if (channels.includes('telegram')) {
      telegramResult = await broadcastJobToTelegram(job);
    }

    return NextResponse.json({
      success: true,
      message: `تم بث الوظيفة #${job.code} إلى القنوات المحددة.`,
      previews: {
        whatsapp: whatsappPreview,
        facebook: facebookPreview,
        telegram: telegramPreview,
      },
      results: {
        whatsapp: whatsappResult,
        facebook: facebookResult,
        telegram: telegramResult,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'حدث خطأ أثناء بث الوظيفة' },
      { status: 500 }
    );
  }
}
