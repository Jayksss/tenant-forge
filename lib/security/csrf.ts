import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import {
  isValidPortalCsrfToken,
  portalCsrfCookieName,
} from "@/lib/security/portal-csrf";

function getCsrfSecret(): string {
  const secret = process.env.CSRF_SECRET?.trim();
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    console.warn(
      "[security] CSRF_SECRET 미설정 — 운영 환경에서는 반드시 설정하세요.",
    );
  }
  return process.env.DATABASE_URL ?? "tenant-forge-dev-csrf-fallback";
}

/** Double-submit: 쿠키 읽기 전용 (설정은 middleware) */
export async function getPortalCsrfToken(
  tenantSlug: string,
): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(portalCsrfCookieName(tenantSlug))?.value;
  return isValidPortalCsrfToken(token) ? token! : null;
}

export function verifyPortalCsrfToken(
  tenantSlug: string,
  formToken: string | null | undefined,
  cookieToken: string | null | undefined,
): boolean {
  if (!formToken || !cookieToken) return false;
  if (
    !isValidPortalCsrfToken(formToken) ||
    formToken !== cookieToken
  ) {
    return false;
  }
  try {
    const a = Buffer.from(formToken, "utf8");
    const b = Buffer.from(cookieToken, "utf8");
    return a.length === b.length && timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

export async function verifyPortalCsrfFromForm(
  tenantSlug: string,
  formData: FormData,
): Promise<boolean> {
  const jar = await cookies();
  const formToken = String(formData.get("csrfToken") ?? "");
  const cookieToken = jar.get(portalCsrfCookieName(tenantSlug))?.value;
  return verifyPortalCsrfToken(tenantSlug, formToken, cookieToken);
}

/** API Route용 서명 토큰 (선택) */
export function signApiPayload(payload: string): string {
  return createHmac("sha256", getCsrfSecret()).update(payload).digest("hex");
}
