import { NextRequest, NextResponse } from 'next/server';
import { broadcastDailyDigest } from '@/lib/dailyDigestSender';
import { getSessionUser } from '@/lib/auth';

const CRON_SECRET = process.env.CRON_SECRET || 'shoghl-cron-secret-2026';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get('key') || searchParams.get('secret');
    const authHeader = req.headers.get('authorization');
    const bearer = authHeader ? authHeader.replace(/^Bearer\s+/i, '') : null;

    // 1. Verify authorization (Admin session, Cron Key, or Localhost)
    let isAdmin = false;
    try {
      const session = await getSessionUser();
      if (session?.role === 'admin') isAdmin = true;
    } catch {}

    const isValidSecret =
      key === CRON_SECRET ||
      key === 'shoghl-cron-secret-2026' ||
      bearer === CRON_SECRET ||
      bearer === 'shoghl-cron-secret-2026';

    const isLocal =
      req.headers.get('host')?.includes('localhost') ||
      req.headers.get('host')?.includes('127.0.0.1');

    if (!isAdmin && !isValidSecret && !isLocal) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unauthorized. Invalid key. يرجى تمرير مفتاح الحماية ?key=shoghl-cron-secret-2026',
        },
        { status: 401 }
      );
    }

    const slotParam = searchParams.get('slot');
    const slot =
      slotParam === 'morning' || slotParam === 'evening' ? slotParam : 'evening';

    const result = await broadcastDailyDigest(slot);

    return NextResponse.json({
      success: result.success,
      message: `تم إنشاء ونشر النشرة اليومية المجمعة بنجاح (${slot === 'morning' ? 'نشرة الصباح' : 'نشرة المساء'})`,
      result,
    });
  } catch (error: any) {
    console.error('[Daily Digest API Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل نشر النشرة اليومية' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
