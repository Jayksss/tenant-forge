import { NextResponse } from "next/server";
import { deleteTenant, getTenantById, setTenantModules } from "@/lib/tenant-store";
import { MODULE_IDS, type ModuleId } from "@/lib/modules";

type Ctx = { params: Promise<{ tenantId: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { tenantId } = await context.params;
  const tenant = getTenantById(tenantId);
  if (!tenant) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ tenant });
}

export async function PATCH(request: Request, context: Ctx) {
  const { tenantId } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const modules = (body as { modules?: unknown }).modules;
  if (!modules || typeof modules !== "object") {
    return NextResponse.json({ error: "modules object required" }, { status: 400 });
  }
  const partial: Partial<Record<ModuleId, boolean>> = {};
  for (const id of MODULE_IDS) {
    if (id === "admin") continue;
    if (id in (modules as Record<string, unknown>)) {
      partial[id] = Boolean((modules as Record<string, unknown>)[id]);
    }
  }
  const tenant = setTenantModules(tenantId, partial);
  if (!tenant) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ tenant });
}

export async function DELETE(_request: Request, context: Ctx) {
  const { tenantId } = await context.params;
  const ok = deleteTenant(tenantId);
  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
