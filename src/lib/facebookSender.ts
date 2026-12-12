/**
 * Facebook Page Automated Broadcasting Service
 * Posts new job announcements directly to the designated Facebook Page via Meta Graph API.
 */

import { IJobForBroadcast } from './whatsappSender';
import { buildJobHashtags } from './jobHelpers';

/**
 * Formats a job announcement specifically for a Facebook post.
 */
export function formatJobFacebookPost(job: IJobForBroadcast): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';
  const jobUrl = `${appUrl}/jobs/${job.slug}`;

  const location = job.district ? `${job.city} - ${job.district}` : job.city;

  const salaryText = job.hideSalary
    ? 'يحدد في المقابلة الشخصية'
    : job.salaryMin && job.salaryMax
    ? `${job.salaryMin.toLocaleString('ar-EG')} إلى ${job.salaryMax.toLocaleString('ar-EG')} ${job.currency || 'ج.م'}`
    : job.salaryMin
    ? `يبدأ من ${job.salaryMin.toLocaleString('ar-EG')} ${job.currency || 'ج.م'}`
    : 'راتب مجزي وبدلات وحوافز';

  const requirementsText =
    Array.isArray(job.requirements) && job.requirements.length > 0
      ? job.requirements.slice(0, 3).map((r) => `  ✓ ${r}`).join('\n')
      : '  ✓ مؤهل مناسب والجدية في العمل.';

  const contactText = job.emailContact
    ? `📧 إيميل التقديم المباشر (HR): ${job.emailContact}\n`
    : job.whatsappContact
    ? `📱 واتساب جهة العمل: ${job.whatsappContact}\n`
    : '';

  const hashtags = buildJobHashtags(job);
  const siteLabel = job.city === 'السويس' ? 'موقع وظائف السويس' : 'منصة شغل للتوظيف';

  return (
    `📢 فرصة عمل شاغرة جديدة في ${job.city}! 🌟\n\n` +
    `💼 المسمى الوظيفي: ${job.title}\n` +
    `🏢 جهة العمل: ${job.company}\n` +
    `📍 الموقع: ${location}\n` +
    `💰 الراتب: ${salaryText}\n` +
    `⏰ نوع الدوام: ${job.type || 'دوام كامل'}\n\n` +
    `📋 الشروط والمتطلبات:\n` +
    `${requirementsText}\n\n` +
    contactText +
    `📲 للتقديم ومعرفة كافة الشروط والتفاصيل عبر ${siteLabel}:\n` +
    `👉 ${jobUrl}\n\n` +
    `🔔 لو الوظيفة مش مناسبة لتخصصك اعمل منشن لصاحبك أو شير في الخير، وتابع الصفحة ليصلك جديد الوظائف يومياً!\n\n` +
    hashtags
  );
}

/**
 * Publishes a job post to the Facebook Page via Meta Graph API.
 */
export async function broadcastJobToFacebook(job: IJobForBroadcast): Promise<{
  success: boolean;
  postId?: string;
  error?: string;
}> {
  const pageId = process.env.FACEBOOK_PAGE_ID;
  const pageAccessToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';
  const jobUrl = `${appUrl}/jobs/${job.slug}`;

  if (!pageId || !pageAccessToken) {
    console.warn(
      '[Facebook Broadcast] Skipped: FACEBOOK_PAGE_ID or FACEBOOK_PAGE_ACCESS_TOKEN is not configured in .env'
    );
    return {
      success: false,
      error: 'Facebook credentials not configured in .env',
    };
  }

  const messageText = formatJobFacebookPost(job);

  try {
    const url = `https://graph.facebook.com/v19.0/${pageId}/feed`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: messageText,
        link: jobUrl,
        access_token: pageAccessToken,
      }),
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      console.error('[Facebook Broadcast Error]:', data.error || data);
      return {
        success: false,
        error: data.error?.message || 'Failed to publish post to Facebook Page',
      };
    }

    console.log(`[Facebook Broadcast Success]: Posted job #${job.code} to Page (Post ID: ${data.id})`);
    return {
      success: true,
      postId: data.id,
    };
  } catch (err: any) {
    console.error('[Facebook Broadcast Exception]:', err.message);
    return {
      success: false,
      error: err.message,
    };
  }
}
