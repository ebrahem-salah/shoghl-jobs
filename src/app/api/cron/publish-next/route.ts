import { NextRequest, NextResponse } from 'next/server';
import { publishNextQueuedJob } from '@/lib/jobSyncEngine';
import { getSessionUser } from '@/lib/auth';

const CRON_SECRET = process.env.CRON_SECRET || 'shoghl-cron-secret-2026';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const key = searchParams.get('key') || searchParams.get('secret');
    const authHeader = req.headers.get('authorization');
    const bearer = authHeader ? authHeader.replace(/^Bearer\s+/i, '') : null;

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
        { success: false, message: 'Unauthorized. Invalid cron secret key.' },
        { status: 401 }
      );
    }

    const result = await publishNextQueuedJob();

    return NextResponse.json(result);
  } catch (error: any) {
    console.error('[Cron Publish-Next Error]:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'فشل تشغيل النشر التدريجي' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
