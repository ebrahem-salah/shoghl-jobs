import { NextRequest, NextResponse } from 'next/server';
import { publishNextQueuedJob } from '@/lib/jobSyncEngine';
import { isAuthorizedCron } from '@/lib/cronAuth';


export async function GET(req: NextRequest) {
  try {
    if (!(await isAuthorizedCron(req))) {
      return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);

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
