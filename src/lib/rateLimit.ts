/**
 * In-memory sliding window rate limiter
 * Protects auth endpoints, bots, and public write APIs against abuse and DDoS.
 */

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

// Clean up expired keys every 5 minutes to prevent memory leaks
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const key of Object.keys(store)) {
      if (store[key].resetTime <= now) {
        delete store[key];
      }
    }
  }, 5 * 60 * 1000);
}

export interface RateLimitOptions {
  intervalMs?: number; // Time window in ms (default: 60,000ms = 1 min)
  maxRequests?: number; // Max requests allowed per window (default: 10)
}

export function checkRateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): {
  allowed: boolean;
  success: boolean;
  limit: number;
  remaining: number;
  resetInSeconds: number;
  resetTime: number;
} {
  const intervalMs = options.intervalMs || 60 * 1000;
  const maxRequests = options.maxRequests || 10;
  const now = Date.now();

  const record = store[identifier];

  if (!record || record.resetTime <= now) {
    store[identifier] = {
      count: 1,
      resetTime: now + intervalMs,
    };
    return {
      allowed: true,
      success: true,
      limit: maxRequests,
      remaining: maxRequests - 1,
      resetInSeconds: Math.ceil(intervalMs / 1000),
      resetTime: now + intervalMs,
    };
  }

  if (record.count >= maxRequests) {
    const resetInSeconds = Math.max(1, Math.ceil((record.resetTime - now) / 1000));
    return {
      allowed: false,
      success: false,
      limit: maxRequests,
      remaining: 0,
      resetInSeconds,
      resetTime: record.resetTime,
    };
  }

  record.count += 1;
  const resetInSeconds = Math.max(1, Math.ceil((record.resetTime - now) / 1000));
  return {
    allowed: true,
    success: true,
    limit: maxRequests,
    remaining: maxRequests - record.count,
    resetInSeconds,
    resetTime: record.resetTime,
  };
}

// Alias for flexibility
export const rateLimit = checkRateLimit;

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers.get('x-real-ip');
  if (realIp) return realIp.trim();
  return '127.0.0.1';
}
