export type RateLimitConfig = {
  /** 윈도우 길이 (ms) */
  windowMs: number;
  /** 윈도우당 최대 요청 수 */
  max: number;
};

type Bucket = {
  count: number;
  resetAt: number;
};

const store = new Map<string, Bucket>();

/** 인메모리 슬라이딩 윈도우 (단일 프로세스·MVP용; 운영 멀티 인스턴스는 Redis 권장) */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig,
): { ok: true } | { ok: false; retryAfterSec: number } {
  const now = Date.now();
  const bucket = store.get(key);

  if (!bucket || now >= bucket.resetAt) {
    store.set(key, { count: 1, resetAt: now + config.windowMs });
    return { ok: true };
  }

  if (bucket.count >= config.max) {
    const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    return { ok: false, retryAfterSec };
  }

  bucket.count += 1;
  return { ok: true };
}

export const PUBLIC_RATE_LIMITS = {
  /** 예약 접수 */
  bookingSubmit: { windowMs: 10 * 60 * 1000, max: 5 },
  /** 비회원 예약 조회 */
  bookingLookup: { windowMs: 10 * 60 * 1000, max: 15 },
  /** 게시글 작성 */
  forumPost: { windowMs: 10 * 60 * 1000, max: 5 },
  /** 슬롯 조회 API */
  bookingSlots: { windowMs: 60 * 1000, max: 40 },
} as const satisfies Record<string, RateLimitConfig>;

export function rateLimitKey(scope: string, ip: string, tenantSlug: string): string {
  return `${scope}:${tenantSlug}:${ip}`;
}
