import fs from 'fs';
import path from 'path';
import { INITIAL_JOBS } from '../src/lib/seedJobs.ts';

// Read .env
const envFile = fs.readFileSync(path.resolve(process.cwd(), '.env'), 'utf8');
const PAGE_ID = envFile.match(/FACEBOOK_PAGE_ID=(.*)/)?.[1]?.trim() || '1461158253750873';
const ACCESS_TOKEN = envFile.match(/FACEBOOK_PAGE_ACCESS_TOKEN=(.*)/)?.[1]?.trim();
const APP_URL = 'https://jobs.ebnywep.com';

if (!ACCESS_TOKEN) {
  console.error('❌ FACEBOOK_PAGE_ACCESS_TOKEN is missing in .env');
  process.exit(1);
}

function formatJobFacebookPost(job) {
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
      ? job.requirements.slice(0, 3).map((r) => `  ✓ ${r}`).join('\n')
      : '  ✓ مؤهل مناسب والجدية في العمل.';

  const contactText = job.emailContact
    ? `📧 إيميل التقديم المباشر (HR): ${job.emailContact}\n`
    : job.whatsappContact
    ? `📱 واتساب جهة العمل: ${job.whatsappContact}\n`
    : '';

  return (
    `📢 فرصة عمل شاغرة جديدة في ${job.city}! 🌟\n\n` +
    `💼 المسمى الوظيفي: ${job.title}\n` +
    `🏢 جهة العمل: ${job.company}\n` +
    `📍 الموقع: ${location}\n` +
    `💰 الراتب: ${salaryText}\n` +
    `⏰ نوع الدوام: ${job.type || 'دوام كامل'}\n\n` +
    `📋 أهم الشروط والمتطلبات:\n` +
    `${requirementsText}\n\n` +
    contactText +
    `📲 للتقديم ومعرفة كافة الشروط والتفاصيل عبر موقع وظائف السويس:\n` +
    `👉 ${jobUrl}\n\n` +
    `#وظائف_السويس #شغل #وظائف_مصر #العين_السخنة #توظيف`
  );
}

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function publishJob(job, index, total) {
  const message = formatJobFacebookPost(job);
  const jobUrl = `${APP_URL}/jobs/${job.slug}`;

  try {
    const res = await fetch(`https://graph.facebook.com/v19.0/${PAGE_ID}/feed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        link: jobUrl,
        access_token: ACCESS_TOKEN,
      }),
    });

    const data = await res.json();
    if (res.ok && data.id) {
      console.log(`[${index + 1}/${total}] ✅ Published to FB: #${job.code} - ${job.title} | Post ID: ${data.id}`);
      return true;
    } else {
      console.error(`[${index + 1}/${total}] ❌ Failed #${job.code}:`, data.error?.message || data);
      return false;
    }
  } catch (err) {
    console.error(`[${index + 1}/${total}] ⚠️ Error on #${job.code}:`, err.message);
    return false;
  }
}

async function run() {
  console.log(`🚀 Starting Facebook batch broadcast to Page ID: ${PAGE_ID}`);
  console.log(`📊 Total jobs to publish: ${INITIAL_JOBS.length}\n`);

  let successCount = 0;
  for (let i = 0; i < INITIAL_JOBS.length; i++) {
    const job = INITIAL_JOBS[i];
    const success = await publishJob(job, i, INITIAL_JOBS.length);
    if (success) successCount++;

    // Safe delay between posts to prevent Facebook spam filtering
    if (i < INITIAL_JOBS.length - 1) {
      await sleep(3500);
    }
  }

  console.log(`\n🎉 Facebook Broadcast complete! Successfully published: ${successCount}/${INITIAL_JOBS.length}`);
}

run();
