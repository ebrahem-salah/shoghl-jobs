import { NextRequest, NextResponse } from 'next/server';
import { runJobSyncPipeline } from '@/lib/jobSyncEngine';
import { getSessionUser } from '@/lib/auth';

// Secret key for external cron calls
const CRON_SECRET = process.env.CRON_SECRET || 'shoghl-cron-secret-2026';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get('key') || searchParams.get('secret');
    const authHeader = req.headers.get('authorization');
    const bearer = authHeader ? authHeader.replace(/^Bearer\s+/i, '') : null;

    // 1. Check if caller is authenticated admin session
    let isAdmin = false;
    try {
      const session = await getSessionUser();
      if (session?.role === 'admin') {
        isAdmin = true;
      }
    } catch {}

    // 2. Check secret key match
    const isValidSecret =
      key === CRON_SECRET ||
      key === 'shoghl-cron-secret-2026' ||
      bearer === CRON_SECRET ||
      bearer === 'shoghl-cron-secret-2026';

    // 3. Check localhost development
    const isLocal = req.headers.get('host')?.includes('localhost') || req.headers.get('host')?.includes('127.0.0.1');

    if (!isAdmin && !isValidSecret && !isLocal) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized. Invalid cron secret key. يرجى تمرير مفتاح الحماية ?key=shoghl-cron-secret-2026 أو تسجيل الدخول كمسؤول.',
        },
        { status: 401 }
      );
    }

    const slotParam = searchParams.get('slot');
    const slot = slotParam === 'morning_9am' || slotParam === 'evening_5pm' ? slotParam : 'manual';

    const result = await runJobSyncPipeline(slot);

    return NextResponse.json({
      success: true,
      message: `تم تشغيل دورة سحب ونشر وظائف السويس والعين السخنة بنجاح (${slot === 'morning_9am' ? 'دورة الصباح 9:00 ص' : slot === 'evening_5pm' ? 'دورة المساء 5:00 م' : 'تشغيل فوري'})`,
      result,
    });
  } catch (error: any) {
    console.error('[Cron API Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل تشغيل دورة السحب الآلي' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
