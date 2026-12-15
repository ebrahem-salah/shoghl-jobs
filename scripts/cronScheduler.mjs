import http from 'http';

const SCHEDULE_HOURS = [9, 17]; // 9:00 AM and 5:00 PM
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3007';
const CRON_SECRET = process.env.CRON_SECRET;

function getCairoNow() {
  // Egypt timezone is UTC+2 in standard time (or UTC+3 in summer)
  const now = new Date();
  const cairoTimeStr = now.toLocaleString('en-US', { timeZone: 'Africa/Cairo' });
  return new Date(cairoTimeStr);
}

function getNextScheduledTime() {
  const cairoNow = getCairoNow();
  const candidates = [];

  for (const hour of SCHEDULE_HOURS) {
    const target = new Date(cairoNow);
    target.setHours(hour, 0, 0, 0);

    if (target.getTime() <= cairoNow.getTime()) {
      // If today's slot has passed, schedule for tomorrow
      target.setDate(target.getDate() + 1);
    }
    candidates.push(target);
  }

  // Sort and pick earliest
  candidates.sort((a, b) => a.getTime() - b.getTime());
  return candidates[0];
}

async function triggerSync(slot) {
  console.log(`\n======================================================`);
  console.log(`⏰ [Cron Trigger] Running automated job sync for slot: ${slot}`);
  console.log(`📅 Cairo Time: ${getCairoNow().toLocaleString('ar-EG')}`);
  console.log(`======================================================\n`);

  try {
    if (!CRON_SECRET) { console.error('CRON_SECRET is not set'); return; }
    const targetUrl = `${APP_URL}/api/cron/sync-jobs?slot=${slot}`;
    const res = await fetch(targetUrl, { headers: { Authorization: `Bearer ${CRON_SECRET}` } });
    const data = await res.json();
    console.log(`[Cron Result]:`, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error(`[Cron Error]:`, err.message);
  }
}

async function scheduleNext() {
  const nextTime = getNextScheduledTime();
  const cairoNow = getCairoNow();
  const delayMs = nextTime.getTime() - cairoNow.getTime();

  const hours = Math.floor(delayMs / (1000 * 60 * 60));
  const minutes = Math.floor((delayMs % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((delayMs % (1000 * 60)) / 1000);

  const slot = nextTime.getHours() === 9 ? 'morning_9am' : 'evening_5pm';
  const label = nextTime.getHours() === 9 ? '9:00 صباحاً' : '5:00 مساءً';

  console.log(`\n⏳ [Cron Scheduler] الموعد القادم: ${label} (بعد ${hours} ساعة و ${minutes} دقيقة و ${seconds} ثانية)`);
  console.log(`📌 تاريخ التنفيذ القادم: ${nextTime.toLocaleDateString('ar-EG')} الساعة ${nextTime.toLocaleTimeString('ar-EG')}`);

  setTimeout(async () => {
    await triggerSync(slot);
    scheduleNext();
  }, delayMs);
}

console.log(`======================================================`);
console.log(`🤖 [شغل - وظائف السويس] محرك الجدولة والسحب الآلي للوظائف`);
console.log(`🕒 المواعيد اليومية المجدولة: 9:00 صباحاً & 5:00 مساءً بتوقيت مصر`);
console.log(`======================================================`);

// Check if user requested an immediate test run
if (process.argv.includes('--now')) {
  console.log(`⚡ [Immediate Run] تشغيل تجريبي فوري بناءً على أمر --now...`);
  triggerSync('manual').then(() => {
    scheduleNext();
  });
} else {
  scheduleNext();
}
