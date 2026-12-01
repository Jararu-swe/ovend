import { LRUCache } from 'lru-cache';
import { NextResponse } from 'next/server';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const cache = new LRUCache<string, RateLimitEntry>({
  max: 5000,
  ttl: 60 * 60 * 1000, // 1 hour max entry retention
});

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
}

/**
 * Fixed-window rate limiter backed by LRUCache.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const existing = cache.get(key);

  if (!existing || existing.resetAt <= now) {
    cache.set(key, { count: 1, resetAt: now + windowMs }, { ttl: windowMs });
    return {
      allowed: true,
      remaining: Math.max(0, limit - 1),
      resetInSeconds: Math.ceil(windowMs / 1000),
    };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetInSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  cache.set(key, existing, { ttl: Math.max(1000, existing.resetAt - now) });

  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.count),
    resetInSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

/**
 * Extracts client IP address from reverse-proxy headers (Vercel / Cloudflare / standard proxies).
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim() || 'unknown';
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}

export function rateLimitResponse(resetInSeconds: number) {
  return NextResponse.json(
    {
      error: `Too many requests. Please wait ${resetInSeconds} seconds and try again.`,
    },
    {
      status: 429,
      headers: {
        'Retry-After': String(resetInSeconds),
      },
    },
  );
}
