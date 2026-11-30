import { NextRequest, NextResponse } from 'next/server';
import { runJobSyncPipeline } from '@/lib/jobSyncEngine';

// Optional secret for cron security
const CRON_SECRET = process.env.CRON_SECRET || 'shoghl-cron-secret-2026';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get('key') || searchParams.get('secret');
    const authHeader = req.headers.get('authorization');
    const bearer = authHeader ? authHeader.replace(/^Bearer\s+/i, '') : null;

    // Verify authorization if CRON_SECRET is set
    if (CRON_SECRET && key !== CRON_SECRET && bearer !== CRON_SECRET) {
      // Allow localhost without secret for development/testing
      const isLocal = req.headers.get('host')?.includes('localhost');
      if (!isLocal) {
        return NextResponse.json(
          { success: false, message: 'Unauthorized. Invalid cron secret key.' },
          { status: 401 }
        );
      }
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
