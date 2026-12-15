/**
 * Rate limiter.
 * - With UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN: shared across all Vercel instances (production).
 * - Without them: in-memory fallback (fine for local dev only; NOT effective on serverless).
 */

export interface RateLimitOptions {
  intervalMs?: number;
  maxRequests?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  success: boolean;
  limit: number;
  remaining: number;
  resetInSeconds: number;
  resetTime: number;
}

const memory = new Map<string, { count: number; resetTime: number }>();

function memoryLimit(id: string, intervalMs: number, max: number): RateLimitResult {
  const now = Date.now();
  if (memory.size > 5000) {
    for (const [k, v] of memory) if (v.resetTime <= now) memory.delete(k);
  }
  let rec = memory.get(id);
  if (!rec || rec.resetTime <= now) {
    rec = { count: 0, resetTime: now + intervalMs };
    memory.set(id, rec);
  }
  rec.count += 1;
  return build(rec.count, max, rec.resetTime, now);
}

function build(count: number, max: number, resetTime: number, now: number): RateLimitResult {
  const allowed = count <= max;
  return {
    allowed,
    success: allowed,
    limit: max,
    remaining: Math.max(0, max - count),
    resetInSeconds: Math.max(1, Math.ceil((resetTime - now) / 1000)),
    resetTime,
  };
}

async function redisLimit(id: string, intervalMs: number, max: number): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const key = `rl:${id}`;
  const now = Date.now();
  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([
      ['INCR', key],
      ['PEXPIRE', key, String(intervalMs), 'NX'],
      ['PTTL', key],
    ]),
    cache: 'no-store',
    signal: AbortSignal.timeout(2500),
  });
  if (!res.ok) throw new Error(`redis ${res.status}`);
  const data = await res.json();
  const count = Number(data?.[0]?.result);
  const ttl = Number(data?.[2]?.result);
  if (!Number.isFinite(count)) throw new Error('redis bad response');
  const resetTime = now + (ttl > 0 ? ttl : intervalMs);
  return build(count, max, resetTime, now);
}

export async function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): Promise<RateLimitResult> {
  const intervalMs = options.intervalMs || 60 * 1000;
  const max = options.maxRequests || 10;

  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      return await redisLimit(identifier, intervalMs, max);
    } catch (e) {
      console.error('[RateLimit] Redis failed, using in-memory fallback:', e);
    }
  }
  return memoryLimit(identifier, intervalMs, max);
}

export const rateLimit = checkRateLimit;

/** On Vercel these headers are set by the platform (client-supplied values are overwritten). */
export function getClientIp(req: Request): string {
  const h = req.headers;
  const vercel = h.get('x-vercel-forwarded-for');
  if (vercel) return vercel.split(',')[0].trim();
  const real = h.get('x-real-ip');
  if (real) return real.trim();
  const fwd = h.get('x-forwarded-for');
  if (fwd) return fwd.split(',').pop()!.trim(); // last hop = added by the proxy, not the client
  return '127.0.0.1';
}
