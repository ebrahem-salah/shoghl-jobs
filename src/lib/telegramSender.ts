/**
 * Telegram Automated Broadcasting Service
 * Sends new job announcements directly to the designated Telegram Channel or Group
 * with interactive inline buttons using the official Telegram Bot API.
 */

import { IJobForBroadcast } from './whatsappSender';
import { buildJobHashtags } from './jobHelpers';

/**
 * Formats a job announcement specifically for Telegram (HTML parse mode).
 */
export function formatJobTelegramMessage(job: IJobForBroadcast): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';
  const jobUrl = `${appUrl}/jobs/${job.slug}`;
  const location = job.district ? `${job.city} - ${job.district}` : job.city;

  const salaryText = job.hideSalary
    ? 'يحدد في المقابلة الشخصية'
    : job.salaryMin && job.salaryMax
    ? `${job.salaryMin.toLocaleString('ar-EG')} إلى ${job.salaryMax.toLocaleString('ar-EG')} ${job.currency || 'ج.م'}`
    : job.salaryMin
    ? `يبدأ من ${job.salaryMin.toLocaleString('ar-EG')} ${job.currency || 'ج.م'}`
    : 'راتب مجزي ومزايا تأمينية';

  const requirementsText =
    Array.isArray(job.requirements) && job.requirements.length > 0
      ? job.requirements.slice(0, 3).map((r) => `  ▫️ ${r}`).join('\n')
      : '  ▫️ مؤهل مناسب والجدية في العمل.';

  const contactText = job.emailContact
    ? `📧 <b>إيميل التوظيف المباشر (HR):</b> <code>${job.emailContact}</code>\n`
    : job.whatsappContact
    ? `📱 <b>واتساب جهة العمل:</b> <code>${job.whatsappContact}</code>\n`
    : '';

  const hashtags = buildJobHashtags(job);

  return (
    `📢 <b>فرصة عمل شاغرة جديدة في ${job.city}!</b> ✨\n\n` +
    `💼 <b>المسمى الوظيفي:</b> ${job.title}\n` +
    `🏢 <b>جهة العمل:</b> ${job.company}\n` +
    `📍 <b>الموقع:</b> ${location}\n` +
    `💰 <b>الراتب:</b> ${salaryText}\n` +
    `⏰ <b>نوع الدوام:</b> ${job.type || 'دوام كامل'}\n\n` +
    `📋 <b>أهم الشروط والمتطلبات:</b>\n` +
    `${requirementsText}\n\n` +
    contactText +
    `🔗 <b>رابط التفاصيل والتقديم المباشر:</b>\n` +
    `<a href="${jobUrl}">${jobUrl}</a>\n\n` +
    hashtags
  );
}

/**
 * Publishes a job post to a Telegram Channel or Group via official Bot API.
 * Supports simultaneous broadcasting to TELEGRAM_CHAT_ID and optional TELEGRAM_CHANNEL_ID.
 */
export async function broadcastJobToTelegram(job: IJobForBroadcast): Promise<{
  success: boolean;
  messageId?: number;
  error?: string;
}> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = Array.from(
    new Set(
      [process.env.TELEGRAM_CHAT_ID, process.env.TELEGRAM_CHANNEL_ID]
        .map((id) => (id || '').trim())
        .filter(Boolean)
    )
  );
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';
  const jobUrl = `${appUrl}/jobs/${job.slug}`;

  if (!botToken || chatIds.length === 0) {
    console.warn(
      '[Telegram Broadcast] Skipped: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not configured in .env'
    );
    return {
      success: false,
      error: 'Telegram credentials not configured in .env',
    };
  }

  const text = formatJobTelegramMessage(job);

  const inlineKeyboard = {
    inline_keyboard: [
      [
        {
          text: '🚀 التقديم الآن والتفاصيل الكاملة',
          url: jobUrl,
        },
      ],
      [
        {
          text: '🌐 تصفح كافة وظائف السويس ومصر',
          url: appUrl,
        },
      ],
    ],
  };

  let lastMessageId: number | undefined;
  let anySuccess = false;
  let lastError: string | undefined;

  for (const chatId of chatIds) {
    try {
      const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: 'HTML',
          disable_web_page_preview: false,
          reply_markup: inlineKeyboard,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.ok) {
        console.error(`[Telegram Broadcast Error] (${chatId}):`, data.description || data);
        lastError = data.description || 'Failed to send message to Telegram';
      } else {
        anySuccess = true;
        lastMessageId = data.result?.message_id;
        console.log(`[Telegram Broadcast Success]: Posted job #${job.code} to Telegram (${chatId})`);
      }
    } catch (err: any) {
      console.error(`[Telegram Broadcast Exception] (${chatId}):`, err.message);
      lastError = err.message;
    }
  }

  return {
    success: anySuccess,
    messageId: lastMessageId,
    error: anySuccess ? undefined : lastError,
  };
}
