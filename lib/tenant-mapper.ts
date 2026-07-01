import type { Tenant as DbTenant } from "@/src/generated/prisma/client";
import { formatDbId } from "./db-id";
import { jsonFieldToString } from "./db-json";
import { dbStatusToApp } from "./db-status";
import { parseModulesJson, serializeModules, defaultModulesRecord } from "./tenant-modules-json";
import { parseSitePlanJson } from "./site-plan";
import type { Tenant, TenantStatus } from "./tenant-types";

export function dbToTenant(row: DbTenant): Tenant {
  const modulesJson = jsonFieldToString(row.modulesJson);
  const modules = parseModulesJson(modulesJson);
  const ctx = {
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    modules,
  };
  return {
    id: formatDbId(row.id),
    slug: row.slug,
    name: row.name,
    status: dbStatusToApp(row.statusCode),
    primaryColor: row.primaryColor,
    tagline: row.tagline,
    modules,
    sitePlan: parseSitePlanJson(jsonFieldToString(row.sitePlanJson), ctx),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export { serializeModules, defaultModulesRecord, parseModulesJson };
export type { TenantStatus };
