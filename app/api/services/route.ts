import { NextResponse } from "next/server";
import { createTenant } from "@/lib/tenant-store";
import {
  requirePlatformApiOrigin,
  requirePlatformApiUser,
} from "@/lib/security/require-platform-api";

export async function POST(request: Request) {
  const origin = requirePlatformApiOrigin(request);
  if (origin instanceof NextResponse) return origin;

  const user = await requirePlatformApiUser();
  if (user instanceof NextResponse) return user;

  let body: {
    name?: string;
    slug?: string;
    tagline?: string;
    serviceType?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = body.name?.trim();
  if (!name) {
    return NextResponse.json({ error: "서비스명을 입력하세요." }, { status: 400 });
  }

  const tenant = await createTenant(name, body.slug?.trim(), body.tagline?.trim());
  return NextResponse.json({ id: tenant.id, slug: tenant.slug });
}
