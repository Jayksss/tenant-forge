import { NextResponse } from "next/server";
import { createTenant, listTenants } from "@/lib/tenant-store";
import {
  requirePlatformApiOrigin,
  requirePlatformApiUser,
} from "@/lib/security/require-platform-api";

export async function GET() {
  const auth = await requirePlatformApiUser();
  if (auth instanceof NextResponse) return auth;

  const tenants = await listTenants();
  return NextResponse.json({ tenants });
}

export async function POST(request: Request) {
  const origin = requirePlatformApiOrigin(request);
  if (origin instanceof NextResponse) return origin;

  const auth = await requirePlatformApiUser();
  if (auth instanceof NextResponse) return auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Body required" }, { status: 400 });
  }
  const name = (body as { name?: unknown }).name;
  const slug = (body as { slug?: unknown }).slug;
  if (typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "name is required" }, { status: 400 });
  }
  const tenant = await createTenant(
    name,
    typeof slug === "string" && slug.trim() ? slug : undefined,
  );
  return NextResponse.json({ tenant }, { status: 201 });
}
