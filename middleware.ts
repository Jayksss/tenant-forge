import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { platformCookieName } from "@/lib/platform-auth/constants";
import {
  generatePortalCsrfToken,
  isValidPortalCsrfToken,
  parsePortalMutationPath,
  portalCsrfCookieName,
  portalCsrfCookieOptions,
} from "@/lib/security/portal-csrf";

const GUEST_ONLY_AUTH_PATHS = ["/login", "/signup", "/forgot-password"];
const AUTH_PATHS = [...GUEST_ONLY_AUTH_PATHS, "/reset-password"];

function isAuthenticated(request: NextRequest): boolean {
  return Boolean(request.cookies.get(platformCookieName())?.value);
}

function tenantHostSuffix(): string {
  return process.env.TENANT_HOST_SUFFIX?.toLowerCase() ?? ".localhost";
}

function resolvePortalMutationSlug(request: NextRequest): string | null {
  const direct = parsePortalMutationPath(request.nextUrl.pathname);
  if (direct) return direct;

  const hostHeader = request.headers.get("host") ?? "";
  const hostname = hostHeader.split(":")[0]?.toLowerCase() ?? "";
  const suffix = tenantHostSuffix();

  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return null;
  }

  if (suffix && hostname.endsWith(suffix)) {
    const sub = hostname.slice(0, -suffix.length).replace(/\.$/, "");
    if (!sub || sub === "www" || sub === "app") {
      return null;
    }
    const rest =
      request.nextUrl.pathname === "/" ? "" : request.nextUrl.pathname;
    return parsePortalMutationPath(`/t/${sub}${rest}`);
  }

  return null;
}

/** CSRF 쿠키는 middleware에서만 설정 (동일 요청의 RSC에서는 Set-Cookie가 보이지 않음) */
function ensurePortalCsrfRedirect(request: NextRequest): NextResponse | null {
  const tenantSlug = resolvePortalMutationSlug(request);
  if (!tenantSlug) return null;

  const name = portalCsrfCookieName(tenantSlug);
  const existing = request.cookies.get(name)?.value;
  if (isValidPortalCsrfToken(existing)) return null;

  const response = NextResponse.redirect(request.url);
  response.cookies.set(
    name,
    generatePortalCsrfToken(),
    portalCsrfCookieOptions(),
  );
  return response;
}

function tenantSubdomainRewrite(request: NextRequest): NextResponse | null {
  const path = request.nextUrl.pathname;
  if (
    path.startsWith("/api") ||
    path.startsWith("/_next") ||
    path.startsWith("/dashboard") ||
    AUTH_PATHS.includes(path)
  ) {
    return null;
  }

  const hostHeader = request.headers.get("host") ?? "";
  const hostname = hostHeader.split(":")[0]?.toLowerCase() ?? "";
  const suffix = tenantHostSuffix();

  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return null;
  }

  if (suffix && hostname.endsWith(suffix)) {
    const sub = hostname.slice(0, -suffix.length).replace(/\.$/, "");
    if (!sub || sub === "www" || sub === "app") {
      return null;
    }
    const url = request.nextUrl.clone();
    const rest = url.pathname === "/" ? "" : url.pathname;
    url.pathname = `/t/${sub}${rest}`;
    return NextResponse.rewrite(url);
  }

  return null;
}

export function middleware(request: NextRequest) {
  const csrfRedirect = ensurePortalCsrfRedirect(request);
  if (csrfRedirect) return csrfRedirect;

  const rewrite = tenantSubdomainRewrite(request);
  if (rewrite) return rewrite;

  const { pathname } = request.nextUrl;
  const authed = isAuthenticated(request);

  if (pathname.startsWith("/dashboard") && !authed) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    return NextResponse.redirect(login);
  }

  if (GUEST_ONLY_AUTH_PATHS.includes(pathname) && authed) {
    const dash = request.nextUrl.clone();
    dash.pathname = "/dashboard";
    return NextResponse.redirect(dash);
  }

  if (pathname === "/" && !authed) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    return NextResponse.redirect(login);
  }

  if (pathname === "/" && authed) {
    const dash = request.nextUrl.clone();
    dash.pathname = "/dashboard";
    return NextResponse.redirect(dash);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
