import { randomInt } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/dbConnect';
import Job from '@/models/Job';
import { broadcastJobToWhatsAppGroup } from '@/lib/whatsappSender';
import { broadcastJobToFacebook } from '@/lib/facebookSender';
import { broadcastJobToTelegram } from '@/lib/telegramSender';
import { normalizeWhatsAppNumber } from '@/lib/jobHelpers';
import { isAuthorizedWebhook } from '@/lib/cronAuth';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';

// Helper to intelligently parse raw job announcement text into structured fields
function parseJobAnnouncement(text: string, senderPhone?: string) {
  let title = 'وظيفة شاغرة';
  let company = 'جهة عمل معتمدة';
  let city = 'القاهرة';
  let salaryMin = 0;
  let salaryMax = 0;
  let type = 'دوام كامل';
  let category = 'وظائف عامة وخدمات';
  let whatsappContact = normalizeWhatsAppNumber(senderPhone);

  // 1. Extract phone number and email
  const phoneMatch = text.match(/(01[0125][0-9]{8})/);
  if (phoneMatch) {
    whatsappContact = normalizeWhatsAppNumber(phoneMatch[1]);
  }

  let emailContact = '';
  const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  if (emailMatch) {
    emailContact = emailMatch[1].trim();
  }

  // 2. Extract city / governorate
  const egyptianLocations = [
    'السويس', 'العين السخنة', 'عتاقة', 'القاهرة', 'الجيزة', 'الإسكندرية', 
    'العاشر من رمضان', '6 أكتوبر', 'أكتوبر', 'الشيخ زايد', 'التجمع', 
    'الإسماعيلية', 'بورسعيد', 'المنصورة', 'طنطا', 'الشرقية', 'الزقازيق', 
    'القليوبية', 'العبور', 'مدينة السادات', 'المنوفية', 'البحر الأحمر', 
    'الغردقة', 'شرم الشيخ', 'أسيوط', 'سوهاج', 'بني سويف', 'المنيا', 'قنا', 'عن بعد'
  ];
  for (const c of egyptianLocations) {
    if (text.includes(c)) {
      city = c;
      break;
    }
  }

  // 3. Extract Job Title (look for "مطلوب ...")
  const titleMatch = text.match(/مطلوب\s+([\u0600-\u06FF\s]{3,45})(?:\s+في|\s+بمرتب|\s+براتب|\s+دوام|\s+خبرة|\s+للعمل|$)/i);
  if (titleMatch) {
    title = titleMatch[1].trim();
  }

  // 4. Extract Category (Schools, Corporate, Banking, Tech, Industry, Healthcare)
  if (/مدرسة|مدرس|معلم|معلمة|تدريس|حضانه|حضانة|رياض أطفال|لغات|انترناشونال|international|igcse|sat|شؤون طلاب/i.test(text)) {
    category = 'مدارس وتعليم وتدريس';
  } else if (/بنك|مصرف|ائتمان|teller|خزينة|صراف|استثمار/i.test(text)) {
    category = 'بنوك وقطاع مصرفي واستثمار';
  } else if (/مبرمج|مطور|برمجة|ويب|سوفت|تطبيق|nextjs|react|python|مهندس شبكات|devops|cloud/i.test(text)) {
    category = 'برمجة وتكنولوجيا المعلومات';
  } else if (/محاسب|حسابات|ضرائب|مالي|مراجعة/i.test(text)) {
    category = 'محاسبة ومالية';
  } else if (/مبيعات|تسويق|سوشيال|ماركتينج|كول سنتر|خدمة عملاء/i.test(text)) {
    category = 'مبيعات وتسويق';
  } else if (/شيف|كاشير|صالة|مطعم|باريستا|ويتر|مطبخ/i.test(text)) {
    category = 'مطاعم وضيافة';
  } else if (/صيدلي|طبيب|تمريض|دكتور|عيادة|معمل|دعاية طبية|medical rep/i.test(text)) {
    category = 'رعاية صحية ومستشفيات';
  } else if (/مهندس|فني|صيانة|إنتاج|درفلة|لحام|تشغيل|مصنع|خطوط إنتاج/i.test(text)) {
    category = 'هندسة وصناعات ثقيلة';
  } else if (/عقار|عقارات|فيلات|وسيط/i.test(text)) {
    category = 'عقارات واستثمار';
  } else if (/مصمم|جرافيك|فيديو|مونتير/i.test(text)) {
    category = 'تصميم وفنون رقمية';
  }

  // 5. Extract Salary
  const salaryMatch = text.match(/(?:مرتب|راتب|بمرتب|براتب)\s*(?:من)?\s*(\d{3,6})(?:\s*(?:إلى|الي|-)\s*(\d{3,6}))?/i);
  if (salaryMatch) {
    salaryMin = parseInt(salaryMatch[1], 10);
    salaryMax = salaryMatch[2] ? parseInt(salaryMatch[2], 10) : salaryMin;
  }

  // 6. Extract Type
  if (/عن بعد|أونلاين|ريموت/i.test(text)) {
    type = 'عن بُعد / Remote';
  } else if (/جزئي|بارت تايم/i.test(text)) {
    type = 'دوام جزئي';
  } else if (/حر|فريلانسر/i.test(text)) {
    type = 'عمل حر';
  }

  return {
    title,
    company,
    city,
    category,
    salaryMin,
    salaryMax,
    type,
    whatsappContact,
    emailContact,
    description: text,
  };
}

export async function POST(req: NextRequest) {
  try {
    if (!isAuthorizedWebhook(req)) {
      return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 });
    }
    const rl = await checkRateLimit(`bot_${getClientIp(req)}`, { intervalMs: 60_000, maxRequests: 30 });
    if (!rl.allowed) {
      return NextResponse.json({ success: false, message: 'Too many requests.' }, { status: 429 });
    }
    await dbConnect();
    const body = await req.json();

    const rawText = body.text || body.message || body.body || '';
    const sender = body.sender || body.from || '';

    if (!rawText || rawText.trim().length < 10) {
      return NextResponse.json(
        {
          success: false,
          message: 'نص الإعلان قصير جداً. يرجى إرسال تفاصيل الوظيفة متضمنة المسمى والمدينة ورقم التواصل.',
        },
        { status: 400 }
      );
    }

    const parsed = parseJobAnnouncement(rawText, sender);

    if (!parsed.whatsappContact && !parsed.emailContact) {
      return NextResponse.json(
        {
          success: false,
          message: 'يرجى إرفاق رقم واتساب الشركة أو بريد إلكتروني للتقديم داخل نص الإعلان.',
        },
        { status: 400 }
      );
    }

    const code = `BOT-${randomInt(100000, 999999)}`;
    const baseSlug = (parsed.title + '-' + parsed.city)
      .toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const newJob = await Job.create({
      code,
      title: parsed.title,
      slug,
      company: parsed.company,
      companyLogo: parsed.category === 'مدارس وتعليم وتدريس' ? '🎓' : parsed.category.includes('بنوك') ? '🏦' : '🤖',
      category: parsed.category,
      city: parsed.city,
      type: parsed.type,
      experienceLevel: 'متوسط',
      salaryMin: parsed.salaryMin,
      salaryMax: parsed.salaryMax,
      currency: 'ج.م',
      hideSalary: parsed.salaryMin === 0,
      description: parsed.description,
      requirements: ['تم استيراد وتأكيد تفاصيل الإعلان عبر منصة شغل الذكية.'],
      benefits: ['تقديم وتواصل فوري مباشر عبر الإيميل أو الواتساب بنقرة واحدة.'],
      whatsappContact: parsed.whatsappContact,
      emailContact: parsed.emailContact || '',
      source: 'whatsapp_bot',
      status: 'active',
      featured: false,
      urgent: true,
    });

    // Automatically broadcast to WhatsApp Group, Facebook Page, and Telegram
    broadcastJobToWhatsAppGroup(newJob).catch((err) =>
      console.error('[Bot Auto WhatsApp Broadcast Failed]:', err)
    );
    broadcastJobToFacebook(newJob).catch((err) =>
      console.error('[Bot Auto Facebook Broadcast Failed]:', err)
    );
    broadcastJobToTelegram(newJob).catch((err) =>
      console.error('[Bot Auto Telegram Broadcast Failed]:', err)
    );

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';
    const jobUrl = `${appUrl}/jobs/${slug}`;

    const replyMessage =
      `🎉 *تم نشر وظيفتك بنجاح على منصة شغل!* 🚀\n\n` +
      `📋 *كود الوظيفة:* #${code}\n` +
      `💼 *المسمى:* ${parsed.title}\n` +
      `📍 *المدينة:* ${parsed.city}\n` +
      `🏷️ *التصنيف:* ${parsed.category}\n` +
      (parsed.salaryMin > 0 ? `💰 *الراتب:* ${parsed.salaryMin.toLocaleString('ar-EG')} ج.م\n` : '') +
      `\n🔗 *رابط إعلانك المباشر للمشاركة:* \n${jobUrl}\n\n` +
      `سيتواصل معك المتقدمون عبر ${parsed.whatsappContact ? 'الواتساب' : 'البريد الإلكتروني'} مباشرة. بالتوفيق! ✨`;

    return NextResponse.json({
      success: true,
      message: 'Job parsed and published successfully via WhatsApp Bot',
      jobCode: code,
      jobUrl,
      replyMessage,
      job: newJob,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'فشل معالجة رسالة البوت' },
      { status: 500 }
    );
  }
}
