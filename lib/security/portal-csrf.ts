export const PORTAL_CSRF_COOKIE_PREFIX = "tf_csrf_";
const TOKEN_BYTES = 32;
const TOKEN_RE = /^[a-f0-9]{64}$/;

export function portalCsrfCookieName(tenantSlug: string): string {
  return `${PORTAL_CSRF_COOKIE_PREFIX}${tenantSlug}`;
}

export function isValidPortalCsrfToken(token: string | undefined | null): boolean {
  return Boolean(token && TOKEN_RE.test(token));
}

/** Edge·Node 공통 — 32바이트 hex 토큰 */
export function generatePortalCsrfToken(): string {
  const bytes = new Uint8Array(TOKEN_BYTES);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function portalCsrfCookieOptions(): {
  httpOnly: boolean;
  sameSite: "lax";
  path: string;
  maxAge: number;
  secure: boolean;
} {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 2,
    secure: process.env.NODE_ENV === "production",
  };
}

/** /t/:slug/booking | /t/:slug/forum */
export function parsePortalMutationPath(pathname: string): string | null {
  const m = pathname.match(/^\/t\/([^/]+)\/(booking|forum)\/?$/);
  return m ? m[1] : null;
}
