// Broadcast all 36 jobs to Telegram group with gentle rate-limiting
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

  return (
    `📢 <b>فرصة عمل شاغرة جديدة في ${job.city}!</b> ✨\n\n` +
    `💼 <b>المسمى الوظيفي:</b> ${job.title}\n` +
    `🏢 <b>جهة العمل:</b> ${job.company}\n` +
    `📍 <b>الموقع:</b> ${location}\n` +
    `💰 <b>الراتب:</b> ${salaryText}\n` +
    `⏰ <b>نوع الدوام:</b> ${job.type || 'دوام كامل'}\n\n` +
    `📋 <b>أهم الشروط والمتطلبات:</b>\n` +
    `${requirementsText}\n\n` +
    `🔗 <b>رابط التفاصيل والتقديم:</b>\n` +
    `<a href="${jobUrl}">${jobUrl}</a>\n\n` +
    `#وظائف_السويس #شغل #توظيف_السويس`
  );
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log('Fetching active jobs from local API...');
  const res = await fetch('http://localhost:3007/api/jobs');
  const data = await res.json();
  const jobs = data.jobs || [];

  console.log(`Found ${jobs.length} jobs to publish.`);

  let successCount = 0;
  let failCount = 0;

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    // Skip JOB-STEEL-01 since we already posted it as test
    if (job.code === 'JOB-STEEL-01') {
      console.log(`[${i + 1}/${jobs.length}] Skipping #JOB-STEEL-01 (already posted).`);
      continue;
    }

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
        successCount++;
        console.log(`[${i + 1}/${jobs.length}] ✅ Posted: #${job.code} - ${job.title} (${job.company})`);
      } else {
        failCount++;
        console.error(`[${i + 1}/${jobs.length}] ❌ Failed #${job.code}:`, result.description);
        if (result.error_code === 429) {
          const retryAfter = (result.parameters?.retry_after || 5) * 1000;
          console.log(`Rate limited, waiting ${retryAfter}ms...`);
          await sleep(retryAfter);
        }
      }
    } catch (err) {
      failCount++;
      console.error(`[${i + 1}/${jobs.length}] ❌ Network error for #${job.code}:`, err.message);
    }

    // 2.2 second polite delay between broadcasts
    await sleep(2200);
  }

  console.log(`\n🎉 Broadcasting finished! Success: ${successCount}, Failed: ${failCount}`);
}

main().catch(console.error);
