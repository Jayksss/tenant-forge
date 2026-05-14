import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

/**
 * 개발: foo.localhost:20600 → 내부적으로 /t/foo 로 rewrite
 * 운영: TENANT_HOST_SUFFIX 예) .sites.example.com
 */
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (
    path.startsWith("/api") ||
    path.startsWith("/_next") ||
    path.startsWith("/dashboard")
  ) {
    return NextResponse.next();
  }

  const hostHeader = request.headers.get("host") ?? "";
  const hostname = hostHeader.split(":")[0]?.toLowerCase() ?? "";
  const suffix =
    process.env.TENANT_HOST_SUFFIX?.toLowerCase() ?? ".localhost";

  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return NextResponse.next();
  }

  if (suffix && hostname.endsWith(suffix)) {
    const sub = hostname.slice(0, -suffix.length).replace(/\.$/, "");
    if (!sub || sub === "www" || sub === "app") {
      return NextResponse.next();
    }
    const url = request.nextUrl.clone();
    const path = url.pathname === "/" ? "" : url.pathname;
    url.pathname = `/t/${sub}${path}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
