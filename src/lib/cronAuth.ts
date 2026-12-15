import { timingSafeEqual } from 'crypto';
import { getSessionUser } from '@/lib/auth';

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Authorized = admin session OR `Authorization: Bearer <CRON_SECRET>`. No query-string keys, no localhost bypass. */
export async function isAuthorizedCron(req: Request): Promise<boolean> {
  const secret = process.env.CRON_SECRET;
  if (secret && secret.length >= 16) {
    const bearer = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
    if (bearer && safeEqual(bearer, secret)) return true;
  }
  try {
    const session = await getSessionUser();
    if (session?.role === 'admin') return true;
  } catch {}
  return false;
}

/** For the WhatsApp bot webhook: requires BOT_WEBHOOK_SECRET in header x-webhook-secret or Bearer. */
export function isAuthorizedWebhook(req: Request): boolean {
  const secret = process.env.BOT_WEBHOOK_SECRET;
  if (!secret || secret.length < 16) return false;
  const provided =
    req.headers.get('x-webhook-secret') ||
    (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  return !!provided && safeEqual(provided, secret);
}
