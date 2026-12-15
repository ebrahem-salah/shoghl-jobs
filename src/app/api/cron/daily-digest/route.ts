import { NextRequest, NextResponse } from 'next/server';
import { broadcastDailyDigest } from '@/lib/dailyDigestSender';
import { isAuthorizedCron } from '@/lib/cronAuth';


export async function GET(req: NextRequest) {
  try {
    if (!(await isAuthorizedCron(req))) {
      return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);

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
