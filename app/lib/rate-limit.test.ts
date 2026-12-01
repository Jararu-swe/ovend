import { describe, it, expect } from 'vitest';
import { checkRateLimit, getClientIp } from './rate-limit';

describe('Rate Limiter', () => {
  it('allows requests up to the configured limit and blocks afterwards', () => {
    const key = `test-rl-${Date.now()}-${Math.random()}`;
    const first = checkRateLimit(key, 2, 60_000);
    const second = checkRateLimit(key, 2, 60_000);
    const third = checkRateLimit(key, 2, 60_000);

    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);
    expect(third.allowed).toBe(false);
    expect(third.remaining).toBe(0);
    expect(third.resetInSeconds).toBeGreaterThan(0);
  });

  it('extracts IP address from forwarded headers cleanly', () => {
    const req1 = new Request('https://vendle.com.ng', {
      headers: { 'x-forwarded-for': '203.0.113.10, 10.0.0.1' },
    });
    expect(getClientIp(req1)).toBe('203.0.113.10');

    const req2 = new Request('https://vendle.com.ng', {
      headers: { 'x-real-ip': '198.51.100.7' },
    });
    expect(getClientIp(req2)).toBe('198.51.100.7');
  });
});
