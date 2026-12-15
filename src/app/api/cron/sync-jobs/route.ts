import { NextRequest, NextResponse } from 'next/server';
import { runJobSyncPipeline } from '@/lib/jobSyncEngine';
import { isAuthorizedCron } from '@/lib/cronAuth';


export async function GET(req: NextRequest) {
  try {
    if (!(await isAuthorizedCron(req))) {
      return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);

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
