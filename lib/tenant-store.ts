import { prisma } from "./db";
import { logAudit } from "./audit";
import { parseDbId } from "./db-id";
import { toJsonField } from "./db-json";
import { appStatusToDb } from "./db-status";
import {
  applyModuleDependencies,
  MODULE_IDS,
  type ModuleId,
} from "./modules";
import { dbToTenant, serializeModules, defaultModulesRecord } from "./tenant-mapper";
import {
  defaultSitePlan,
  serializeSitePlan,
  syncSitePlanModules,
  type SitePlan,
} from "./site-plan";
import type { Tenant, TenantStatus } from "./tenant-types";

export type { Tenant, TenantStatus, ForumPost } from "./tenant-types";
export { normalizeManualSlug } from "./tenant-slug";

export async function listTenants(): Promise<Tenant[]> {
  const rows = await prisma.tenant.findMany({
    where: { useYn: "Y" },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(dbToTenant);
}

export async function getTenantBySlug(slug: string): Promise<Tenant | undefined> {
  const row = await prisma.tenant.findFirst({
    where: { slug, useYn: "Y" },
  });
  return row ? dbToTenant(row) : undefined;
}

export async function getTenantById(id: string): Promise<Tenant | undefined> {
  const dbId = parseDbId(id);
  if (dbId == null) return undefined;

  const row = await prisma.tenant.findFirst({
    where: { id: dbId, useYn: "Y" },
  });
  return row ? dbToTenant(row) : undefined;
}

export async function createTenant(
  name: string,
  slugHint?: string,
  tagline?: string | null,
): Promise<Tenant> {
  const { slugifyAscii, normalizeManualSlug } = await import("./tenant-slug");
  let base = slugHint
    ? (normalizeManualSlug(slugHint) ?? slugifyAscii(slugHint))
    : slugifyAscii(name);
  if (!base) base = `site-${Date.now().toString(36)}`;

  let slug = base;
  let n = 1;
  while (await prisma.tenant.findUnique({ where: { slug } })) {
    slug = `${base}-${n++}`;
  }

  const modules = defaultModulesRecord();
  const plan = defaultSitePlan({
    slug,
    name: name.trim(),
    tagline: tagline?.trim() || null,
    modules,
  });

  const row = await prisma.$transaction(async (tx) => {
    const tenantRow = await tx.tenant.create({
      data: {
        slug,
        name: name.trim(),
        statusCode: "DRAFT",
        primaryColor: "#059669",
        tagline: tagline?.trim() || null,
        modulesJson: toJsonField(serializeModules(modules)),
        sitePlanJson: toJsonField(serializeSitePlan(plan)),
        useYn: "Y",
      },
    });

    await tx.boardMaster.create({
      data: {
        tenantId: tenantRow.id,
        boardCode: "default",
        boardName: "공지·소식",
      },
    });

    return tenantRow;
  });

  const tenant = dbToTenant(row);
  await logAudit("tenant.created", tenant.slug, tenant.id);
  return tenant;
}

export async function updateTenantProfile(
  id: string,
  patch: {
    status?: TenantStatus;
    primaryColor?: string;
    tagline?: string | null;
    name?: string;
  },
): Promise<Tenant | undefined> {
  const dbId = parseDbId(id);
  if (dbId == null) return undefined;

  const existing = await prisma.tenant.findFirst({
    where: { id: dbId, useYn: "Y" },
  });
  if (!existing) return undefined;

  const row = await prisma.tenant.update({
    where: { id: dbId },
    data: {
      ...(patch.status !== undefined
        ? { statusCode: appStatusToDb(patch.status) }
        : {}),
      ...(patch.primaryColor !== undefined
        ? { primaryColor: patch.primaryColor }
        : {}),
      ...(patch.tagline !== undefined ? { tagline: patch.tagline } : {}),
      ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
      ...(patch.status === "published" ? { publishedAt: new Date() } : {}),
    },
  });
  const tenant = dbToTenant(row);
  await logAudit("tenant.profile_updated", JSON.stringify(patch), id);
  return tenant;
}

export async function setTenantModules(
  id: string,
  modules: Partial<Record<ModuleId, boolean>>,
): Promise<Tenant | undefined> {
  const dbId = parseDbId(id);
  if (dbId == null) return undefined;

  const row = await prisma.$transaction(async (tx) => {
    const existing = await tx.tenant.findFirst({
      where: { id: dbId, useYn: "Y" },
    });
    if (!existing) return null;

    const current = dbToTenant(existing).modules;
    const merged = { ...current };
    for (const key of MODULE_IDS) {
      if (key in modules) {
        if (key === "admin") {
          merged.admin = true;
          continue;
        }
        merged[key] = Boolean(modules[key]);
      }
    }
    const withDeps = applyModuleDependencies(merged);

    const prev = dbToTenant(existing);
    const syncedPlan = syncSitePlanModules(prev.sitePlan, {
      ...prev,
      modules: withDeps,
    });

    return tx.tenant.update({
      where: { id: dbId },
      data: {
        modulesJson: toJsonField(serializeModules(withDeps)),
        sitePlanJson: toJsonField(serializeSitePlan(syncedPlan)),
      },
    });
  });

  if (!row) return undefined;

  const tenant = dbToTenant(row);
  await logAudit("tenant.modules_updated", serializeModules(tenant.modules), id);
  return tenant;
}

export async function updateSitePlan(
  id: string,
  plan: SitePlan,
): Promise<Tenant | undefined> {
  const dbId = parseDbId(id);
  if (dbId == null) return undefined;

  const row = await prisma.$transaction(async (tx) => {
    const existing = await tx.tenant.findFirst({
      where: { id: dbId, useYn: "Y" },
    });
    if (!existing) return null;

    const tenant = dbToTenant(existing);
    const synced = syncSitePlanModules(plan, tenant);

    return tx.tenant.update({
      where: { id: dbId },
      data: { sitePlanJson: toJsonField(serializeSitePlan(synced)) },
    });
  });

  if (!row) return undefined;

  const updated = dbToTenant(row);
  await logAudit("tenant.site_plan_updated", updated.slug, id);
  return updated;
}

export function enabledModuleRoutes(tenant: Tenant): ModuleId[] {
  return MODULE_IDS.filter((id) => tenant.modules[id]);
}

export function enabledPublicModuleRoutes(tenant: Tenant): ModuleId[] {
  return MODULE_IDS.filter((id) => tenant.modules[id] && id !== "admin");
}

export async function deleteTenant(id: string): Promise<boolean> {
  const dbId = parseDbId(id);
  if (dbId == null) return false;

  const existing = await prisma.tenant.findFirst({
    where: { id: dbId, useYn: "Y" },
  });
  if (!existing) return false;

  await prisma.tenant.delete({ where: { id: dbId } });
  await logAudit("tenant.deleted", existing.slug, id);
  return true;
}

/** draft 테넌트는 미리보기 쿼리 없이 공개 접근 불가 */
export function canViewPublicTenant(
  tenant: Tenant,
  opts: { preview?: boolean },
): boolean {
  if (tenant.status === "published") return true;
  return Boolean(opts.preview);
}
