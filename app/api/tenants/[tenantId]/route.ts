import { NextResponse } from "next/server";
import {
  deleteTenant,
  setTenantModules,
  updateTenantProfile,
} from "@/lib/tenant-store";
import { MODULE_IDS, type ModuleId } from "@/lib/modules";
import type { TenantStatus } from "@/lib/tenant-types";
import {
  requirePlatformApiOrigin,
  requirePlatformApiUser,
} from "@/lib/security/require-platform-api";
import { requireTenantById } from "@/lib/tenant-api";

type Ctx = { params: Promise<{ tenantId: string }> };

export async function GET(_request: Request, context: Ctx) {
  const auth = await requirePlatformApiUser();
  if (auth instanceof NextResponse) return auth;

  const { tenantId } = await context.params;
  const tenant = await requireTenantById(tenantId);
  if (tenant instanceof NextResponse) return tenant;
  return NextResponse.json({ tenant });
}

export async function PATCH(request: Request, context: Ctx) {
  const origin = requirePlatformApiOrigin(request);
  if (origin instanceof NextResponse) return origin;

  const auth = await requirePlatformApiUser();
  if (auth instanceof NextResponse) return auth;

  const { tenantId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Body required" }, { status: 400 });
  }

  const record = body as Record<string, unknown>;
  let tenant = await requireTenantById(tenantId);
  if (tenant instanceof NextResponse) return tenant;

  if (record.modules && typeof record.modules === "object") {
    const partial: Partial<Record<ModuleId, boolean>> = {};
    for (const id of MODULE_IDS) {
      if (id === "admin") continue;
      if (id in (record.modules as Record<string, unknown>)) {
        partial[id] = Boolean((record.modules as Record<string, unknown>)[id]);
      }
    }
    tenant = (await setTenantModules(tenantId, partial)) ?? tenant;
  }

  const profile: {
    status?: TenantStatus;
    primaryColor?: string;
    tagline?: string | null;
    name?: string;
  } = {};
  if (record.status === "draft" || record.status === "published") {
    profile.status = record.status;
  }
  if (typeof record.primaryColor === "string") {
    profile.primaryColor = record.primaryColor;
  }
  if (record.tagline === null || typeof record.tagline === "string") {
    profile.tagline = record.tagline as string | null;
  }
  if (typeof record.name === "string") {
    profile.name = record.name;
  }
  if (Object.keys(profile).length > 0) {
    tenant = (await updateTenantProfile(tenantId, profile)) ?? tenant;
  }

  return NextResponse.json({ tenant });
}

export async function DELETE(request: Request, context: Ctx) {
  const origin = requirePlatformApiOrigin(request);
  if (origin instanceof NextResponse) return origin;

  const auth = await requirePlatformApiUser();
  if (auth instanceof NextResponse) return auth;

  const { tenantId } = await context.params;
  const tenant = await requireTenantById(tenantId);
  if (tenant instanceof NextResponse) return tenant;

  const ok = await deleteTenant(tenantId);
  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
