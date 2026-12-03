/**
 * WhatsApp Group Automated Broadcasting Service
 * Sends newly created or selected jobs directly into a designated WhatsApp Group.
 */

export interface IJobForBroadcast {
  code: string;
  title: string;
  slug: string;
  company: string;
  category?: string;
  city: string;
  district?: string;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  hideSalary?: boolean;
  type?: string;
  requirements?: string[];
  benefits?: string[];
  whatsappContact?: string;
  emailContact?: string;
  applicationLink?: string;
}

/**
 * Formats a job into an attractive, clear WhatsApp group announcement.
 */
export function formatJobWhatsAppMessage(job: IJobForBroadcast): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://jobs.ebnywep.com';
  const jobUrl = `${appUrl}/jobs/${job.slug}`;

  const location = job.district ? `${job.city} (${job.district})` : job.city;

  const salaryText = job.hideSalary
    ? 'يحدد في المقابلة الشخصية'
    : job.salaryMin && job.salaryMax
    ? `${job.salaryMin.toLocaleString('ar-EG')} - ${job.salaryMax.toLocaleString('ar-EG')} ${job.currency || 'ج.م'}`
    : job.salaryMin
    ? `يبدأ من ${job.salaryMin.toLocaleString('ar-EG')} ${job.currency || 'ج.م'}`
    : 'راتب مجزي ومزايا';

  const requirementsText =
    Array.isArray(job.requirements) && job.requirements.length > 0
      ? job.requirements.slice(0, 3).map((r) => `  • ${r}`).join('\n')
      : '  • مؤهل مناسب وخبرة في المجال المطلوب.';

  return (
    `📢 *وظيفة شاغرة جديدة في ${job.city}!* 🌟\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `💼 *المسمى الوظيفي:* ${job.title}\n` +
    `🏢 *جهة العمل:* ${job.company}\n` +
    `📍 *الموقع:* ${location}\n` +
    `💰 *الراتب:* ${salaryText}\n` +
    `⏰ *نوع الدوام:* ${job.type || 'دوام كامل'}\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `📋 *أهم الشروط والمتطلبات:*\n` +
    `${requirementsText}\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `📲 *للتقديم الفوري والتفاصيل الكاملة:*\n` +
    `🔗 ${jobUrl}\n` +
    `━━━━━━━━━━━━━━━━━━\n` +
    `🔔 _تابع الجروب باستمرار ليصلك أحدث شواغر الشركات يومياً_`
  );
}

/**
 * Broadcasts a formatted job message to the configured WhatsApp Group.
 * Supports UltraMsg, Green-API, or any custom Webhook gateway.
 */
export async function broadcastJobToWhatsAppGroup(job: IJobForBroadcast): Promise<{
  success: boolean;
  error?: string;
  provider?: string;
}> {
  const provider = (process.env.WHATSAPP_GATEWAY_PROVIDER || 'ultramsg').toLowerCase();
  const groupId = process.env.WHATSAPP_GROUP_ID; // e.g. "120363xxxxxxxxx@g.us" or "chat_id"
  const instanceId = process.env.WHATSAPP_INSTANCE_ID;
  const token = process.env.WHATSAPP_API_TOKEN;

  if (!groupId || !instanceId || !token) {
    console.warn(
      '[WhatsApp Broadcast] Skipped: WHATSAPP_GROUP_ID, WHATSAPP_INSTANCE_ID or WHATSAPP_API_TOKEN is not configured in .env'
    );
    return {
      success: false,
      error: 'WhatsApp credentials or Group ID not configured in .env',
      provider,
    };
  }

  const messageText = formatJobWhatsAppMessage(job);

  try {
    let response: Response;

    if (provider === 'green-api') {
      // Green-API Gateway implementation
      const url = `https://api.green-api.com/waInstance${instanceId}/sendMessage/${token}`;
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chatId: groupId.includes('@') ? groupId : `${groupId}@g.us`,
          message: messageText,
        }),
      });
    } else if (provider === 'custom') {
      // Custom Webhook Gateway implementation
      const customUrl = process.env.WHATSAPP_CUSTOM_WEBHOOK_URL || '';
      response = await fetch(customUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          groupId,
          message: messageText,
          job,
        }),
      });
    } else {
      // Default: UltraMsg Gateway implementation
      const url = `https://api.ultramsg.com/${instanceId}/messages/chat`;
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          to: groupId.includes('@') ? groupId : `${groupId}@g.us`,
          body: messageText,
        }),
      });
    }

    const data = await response.json();

    if (!response.ok) {
      console.error('[WhatsApp Broadcast Error]:', data);
      return { success: false, error: data.message || 'Failed to send message to group', provider };
    }

    console.log(`[WhatsApp Broadcast Success]: Sent job #${job.code} to group ${groupId}`);
    return { success: true, provider };
  } catch (err: any) {
    console.error('[WhatsApp Broadcast Exception]:', err.message);
    return { success: false, error: err.message, provider };
  }
}
