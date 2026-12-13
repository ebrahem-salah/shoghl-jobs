/**
 * Daily Job Digest Broadcasting Service
 * Generates and publishes high-engagement daily job round-ups to Facebook and Telegram.
 */

import { dbConnect } from './dbConnect';
import Job from '@/models/Job';
import { ABROAD_CITIES, getAbroadDestination } from './jobHelpers';

export interface IDigestResult {
  success: boolean;
  facebookPostId?: string;
  telegramMessageId?: number;
  totalJobsFeatured: number;
  error?: string;
}

/**
 * Formats an attractive, structured Daily Job Digest post for Facebook.
 */
export function formatDailyDigestFacebook(
  suezJobs: any[],
  corpJobs: any[],
  schoolJobs: any[],
  abroadJobs: any[],
  slot: 'morning' | 'evening' | 'manual' = 'evening'
): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';
  const timeTitle =
    slot === 'morning'
      ? '☀️ نشرة شُغل الصباحية لأحدث الوظائف'
      : '🌙 حصاد شُغل اليومي: أهم وظائف اليوم في مصر والخارج';

  let text = `📢 ${timeTitle} 🌟\n`;
  text += `جمّعنا لك أهم الشواغر المعتمدة المنشورة اليوم للتقديم الفوري:\n`;
  text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

  if (schoolJobs.length > 0) {
    text += `🎓 قطاع المدارس الخاصة والدولية:\n`;
    schoolJobs.forEach((j) => {
      text += `• ${j.title} - ${j.company} (${j.city})\n`;
      text += `🔗 التقديم: ${appUrl}/jobs/${j.slug}\n\n`;
    });
  }

  if (corpJobs.length > 0) {
    text += `🏢 قطاع الشركات والبنوك والتكنولوجيا:\n`;
    corpJobs.forEach((j) => {
      text += `• ${j.title} - ${j.company} (${j.city})\n`;
      text += `🔗 التقديم: ${appUrl}/jobs/${j.slug}\n\n`;
    });
  }

  if (suezJobs.length > 0) {
    text += `⚓ مصانع وشركات السويس والعين السخنة:\n`;
    suezJobs.forEach((j) => {
      text += `• ${j.title} - ${j.company}\n`;
      text += `🔗 التقديم: ${appUrl}/jobs/${j.slug}\n\n`;
    });
  }

  if (abroadJobs.length > 0) {
    text += `✈️ فرص السفر والعمل بالخارج للمصريين:\n`;
    abroadJobs.forEach((j) => {
      const dest = getAbroadDestination(j);
      text += `• [${dest.flag} ${dest.destination}] ${j.title} - ${j.company}\n`;
      if (!j.hideSalary && j.salaryMin) {
        text += `💰 الراتب: ${j.salaryMin}${j.salaryMax ? ` - ${j.salaryMax}` : ''} ${j.currency || ''}\n`;
      }
    });
    text += `🔗 تفاصيل الفرص المباشرة بالخارج: ${appUrl}/abroad\n\n`;
  }

  text += `━━━━━━━━━━━━━━━━━━━━━\n`;
  text += `📲 تصفح وقدّم على مئات الوظائف في جميع المحافظات مجاناً:\n`;
  text += `👉 ${appUrl}\n\n`;
  text += `#وظائف_مصر #وظائف_السويس #وظائف_اليوم #وظائف_بالخارج #مدارس_دولية #توظيف_مصر #شغل`;

  return text;
}

/**
 * Formats an attractive, structured Daily Job Digest post for Telegram (HTML parse mode).
 */
export function formatDailyDigestTelegram(
  suezJobs: any[],
  corpJobs: any[],
  schoolJobs: any[],
  abroadJobs: any[],
  slot: 'morning' | 'evening' | 'manual' = 'evening'
): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';
  const timeTitle =
    slot === 'morning'
      ? '☀️ <b>نشرة شُغل الصباحية لأحدث الوظائف</b>'
      : '🌙 <b>حصاد شُغل اليومي: أهم وظائف اليوم في مصر والخارج</b>';

  let text = `📢 ${timeTitle} ✨\n`;
  text += `إليك ملخص أبرز الشواغر المعتمدة المنشورة اليوم:\n`;
  text += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

  if (schoolJobs.length > 0) {
    text += `🎓 <b>قطاع المدارس والتعليم:</b>\n`;
    schoolJobs.forEach((j) => {
      text += `▫️ <b>${j.title}</b> (${j.company})\n`;
      text += `🔗 <a href="${appUrl}/jobs/${j.slug}">اضغط هنا للتقديم والتفاصيل</a>\n\n`;
    });
  }

  if (corpJobs.length > 0) {
    text += `🏢 <b>قطاع الشركات والبنوك والاتصالات:</b>\n`;
    corpJobs.forEach((j) => {
      text += `▫️ <b>${j.title}</b> (${j.company})\n`;
      text += `🔗 <a href="${appUrl}/jobs/${j.slug}">اضغط هنا للتقديم والتفاصيل</a>\n\n`;
    });
  }

  if (suezJobs.length > 0) {
    text += `⚓ <b>مصانع وشركات السويس والسخنة:</b>\n`;
    suezJobs.forEach((j) => {
      text += `▫️ <b>${j.title}</b> (${j.company})\n`;
      text += `🔗 <a href="${appUrl}/jobs/${j.slug}">اضغط هنا للتقديم والتفاصيل</a>\n\n`;
    });
  }

  if (abroadJobs.length > 0) {
    text += `✈️ <b>وظائف بالخارج وعن بُعد دولية للمصريين:</b>\n`;
    abroadJobs.forEach((j) => {
      const dest = getAbroadDestination(j);
      text += `▫️ ${dest.flag} <b>${j.title}</b> - ${dest.destination}\n`;
    });
    text += `🔗 <a href="${appUrl}/abroad">تصفح كافة وظائف الخارج والعمل الدولي</a>\n\n`;
  }

  text += `━━━━━━━━━━━━━━━━━━━━━\n`;
  text += `📲 <b>تصفح وقدم مباشرة على جميع الوظائف:</b>\n`;
  text += `<a href="${appUrl}">${appUrl}</a>\n\n`;
  text += `#وظائف_مصر #وظائف_السويس #وظائف_بالخارج #شغل`;

  return text;
}

/**
 * Gathers today's top vacancies and broadcasts the Daily Digest to Facebook and Telegram.
 */
export async function broadcastDailyDigest(
  slot: 'morning' | 'evening' | 'manual' = 'evening'
): Promise<IDigestResult> {
  await dbConnect();

  // 1. Fetch top jobs by category (including real live abroad jobs)
  const [suezJobs, corpJobs, schoolJobs, abroadSample] = await Promise.all([
    Job.find({ city: 'السويس', status: 'active' })
      .sort({ createdAt: -1 })
      .limit(2)
      .lean(),
    Job.find({
      category: { $in: ['بنوك ومصارف', 'تكنولوجيا وبرمجيات', 'شركات كبرى ولينكد إن', 'بنوك وقطاع مصرفي واستثمار', 'برمجة وتكنولوجيا المعلومات'] },
      status: 'active',
    })
      .sort({ createdAt: -1 })
      .limit(2)
      .lean(),
    Job.find({ category: 'مدارس وتعليم وتدريس', status: 'active' })
      .sort({ createdAt: -1 })
      .limit(2)
      .lean(),
    Job.find({
      status: 'active',
      $or: [{ city: { $in: [...ABROAD_CITIES] } }, { type: 'عن بُعد / Remote' }],
    })
      .sort({ createdAt: -1 })
      .limit(3)
      .lean(),
  ]);

  const totalJobsFeatured =
    suezJobs.length + corpJobs.length + schoolJobs.length + abroadSample.length;

  const result: IDigestResult = {
    success: false,
    totalJobsFeatured,
  };

  // 2. Broadcast to Telegram Channel/Group
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (botToken && chatId) {
    try {
      const tgText = formatDailyDigestTelegram(suezJobs, corpJobs, schoolJobs, abroadSample, slot);
      const tgUrl = `https://api.telegram.org/bot${botToken}/sendMessage`;
      const tgRes = await fetch(tgUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: tgText,
          parse_mode: 'HTML',
          disable_web_page_preview: false,
        }),
      });
      const tgData = await tgRes.json();
      if (tgData.ok) {
        result.telegramMessageId = tgData.result?.message_id;
        console.log(`[DailyDigest] ✅ Sent to Telegram (msg_id: ${result.telegramMessageId})`);
      } else {
        console.error('[DailyDigest Telegram Error]:', tgData);
      }
    } catch (err: any) {
      console.error('[DailyDigest Telegram Exception]:', err.message);
    }
  }

  // 3. Broadcast to Facebook Page
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const pageAccessToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';

  if (pageId && pageAccessToken) {
    try {
      const fbText = formatDailyDigestFacebook(suezJobs, corpJobs, schoolJobs, abroadSample, slot);
      const fbUrl = `https://graph.facebook.com/v19.0/${pageId}/feed`;
      const fbRes = await fetch(fbUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: fbText,
          link: `${appUrl}/abroad`,
          access_token: pageAccessToken,
        }),
      });
      const fbData = await fbRes.json();
      if (fbRes.ok && fbData.id) {
        result.facebookPostId = fbData.id;
        result.success = true;
        console.log(`[DailyDigest] ✅ Sent to Facebook Page (post_id: ${result.facebookPostId})`);
      } else {
        console.error('[DailyDigest Facebook Error]:', fbData);
        result.error = fbData.error?.message;
      }
    } catch (err: any) {
      console.error('[DailyDigest Facebook Exception]:', err.message);
      result.error = err.message;
    }
  }

  if (result.telegramMessageId || result.facebookPostId) {
    result.success = true;
  }

  return result;
}
