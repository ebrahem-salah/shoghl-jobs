// Re-broadcast all 36 jobs to Telegram group with official company emails and gentle pacing
const BOT_TOKEN = '9244277637:AAEYeRVNgYkKxv1RFccCm2dfAN1xnbB9G_o';
const CHAT_ID = '-1005791083560';
const APP_URL = 'https://jobs.ebnywep.com';

function formatJobTelegramMessage(job) {
  const jobUrl = `${APP_URL}/jobs/${job.slug}`;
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
    `#وظائف_السويس #شغل #توظيف_السويس`
  );
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sendWithRetry(job, index, total) {
  const text = formatJobTelegramMessage(job);
  const jobUrl = `${APP_URL}/jobs/${job.slug}`;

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
          text: '🌐 تصفح كافة وظائف السويس',
          url: APP_URL,
        },
      ],
    ],
  };

  let attempts = 0;
  while (attempts < 3) {
    attempts++;
    try {
      const resp = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: CHAT_ID,
          text,
          parse_mode: 'HTML',
          reply_markup: inlineKeyboard,
        }),
      });

      const result = await resp.json();
      if (result.ok) {
        console.log(`[${index + 1}/${total}] ✅ Posted: #${job.code} - ${job.title} (${job.company})`);
        return true;
      }

      if (result.error_code === 429) {
        const retryAfter = (result.parameters?.retry_after || 5) * 1000 + 1000;
        console.log(`Rate limited on #${job.code}, waiting ${retryAfter / 1000}s before retry...`);
        await sleep(retryAfter);
      } else {
        console.error(`[${index + 1}/${total}] ❌ Failed #${job.code}:`, result.description);
        return false;
      }
    } catch (err) {
      console.error(`[${index + 1}/${total}] ❌ Network error for #${job.code}:`, err.message);
      await sleep(3000);
    }
  }
  return false;
}

async function main() {
  console.log('Fetching active jobs from local API...');
  const res = await fetch('http://localhost:3007/api/jobs');
  const data = await res.json();
  const jobs = data.jobs || [];

  console.log(`Found ${jobs.length} jobs to publish with updated official company HR emails.`);

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < jobs.length; i++) {
    const ok = await sendWithRetry(jobs[i], i, jobs.length);
    if (ok) successCount++;
    else failCount++;

    // Polite delay between broadcasts
    await sleep(2500);
  }

  console.log(`\n🎉 Broadcasting finished! Success: ${successCount}, Failed: ${failCount}`);
}

main().catch(console.error);
