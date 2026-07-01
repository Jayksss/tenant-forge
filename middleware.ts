import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { platformCookieName } from "@/lib/platform-session";

const AUTH_PATHS = ["/login", "/signup", "/forgot-password"];

function isAuthenticated(request: NextRequest): boolean {
  return Boolean(request.cookies.get(platformCookieName())?.value);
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
  const suffix =
    process.env.TENANT_HOST_SUFFIX?.toLowerCase() ?? ".localhost";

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
  const rewrite = tenantSubdomainRewrite(request);
  if (rewrite) return rewrite;

  const { pathname } = request.nextUrl;
  const authed = isAuthenticated(request);

  if (pathname.startsWith("/dashboard") && !authed) {
    const login = request.nextUrl.clone();
    login.pathname = "/login";
    return NextResponse.redirect(login);
  }

  if (AUTH_PATHS.includes(pathname) && authed) {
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
