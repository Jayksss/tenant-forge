import { getClientIp } from "@/lib/security/client-ip";
import {
  checkRateLimit,
  rateLimitKey,
  type RateLimitConfig,
} from "@/lib/security/rate-limit";
import { verifyPortalCsrfFromForm } from "@/lib/security/csrf";

export type PublicGuardResult =
  | { ok: true }
  | { ok: false; error: string; status: number };

export async function guardPublicMutation(opts: {
  scope: string;
  tenantSlug: string;
  formData: FormData;
  rateLimit: RateLimitConfig;
}): Promise<PublicGuardResult> {
  const ip = await getClientIp();
  const rl = checkRateLimit(
    rateLimitKey(opts.scope, ip, opts.tenantSlug),
    opts.rateLimit,
  );
  if (!rl.ok) {
    return {
      ok: false,
      error: `요청이 너무 많습니다. ${rl.retryAfterSec}초 후 다시 시도해 주세요.`,
      status: 429,
    };
  }

  const csrfOk = await verifyPortalCsrfFromForm(opts.tenantSlug, opts.formData);
  if (!csrfOk) {
    return {
      ok: false,
      error: "보안 토큰이 유효하지 않습니다. 페이지를 새로고침 후 다시 시도해 주세요.",
      status: 403,
    };
  }

  return { ok: true };
}

export async function guardPublicRead(opts: {
  scope: string;
  tenantSlug: string;
  rateLimit: RateLimitConfig;
}): Promise<PublicGuardResult> {
  const ip = await getClientIp();
  const rl = checkRateLimit(
    rateLimitKey(opts.scope, ip, opts.tenantSlug),
    opts.rateLimit,
  );
  if (!rl.ok) {
    return {
      ok: false,
      error: `요청이 너무 많습니다. ${rl.retryAfterSec}초 후 다시 시도해 주세요.`,
      status: 429,
    };
  }
  return { ok: true };
}
