import { NextResponse } from "next/server";
import { recordVisit } from "@/lib/analytics";
import { getTenantBySlug } from "@/lib/tenant-store";

type Body = {
  sessionKey?: string;
  path?: string;
  referrer?: string;
};

function clientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? null;
  return request.headers.get("x-real-ip");
}

export async function POST(
  request: Request,
  context: { params: Promise<{ tenantSlug: string }> },
) {
  const { tenantSlug } = await context.params;
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }

  let body: Body = {};
  try {
    body = (await request.json()) as Body;
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const url = new URL(request.url);
  if (url.searchParams.get("tfPreview") === "1") {
    return NextResponse.json({ ok: true, skipped: "preview" });
  }

  const sessionKey = body.sessionKey?.trim();
  const path = body.path?.trim();
  if (!sessionKey || !path) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  try {
    const ok = await recordVisit({
      tenantId: tenant.id,
      sessionKey,
      pagePath: path,
      referrer: body.referrer,
      userAgent: request.headers.get("user-agent"),
      ip: clientIp(request),
    });
    return NextResponse.json({ ok });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
