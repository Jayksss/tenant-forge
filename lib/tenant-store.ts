import type { ModuleId } from "./modules";
import { MODULE_IDS } from "./modules";

export type Tenant = {
  id: string;
  slug: string;
  name: string;
  modules: Record<ModuleId, boolean>;
  createdAt: string;
};

function defaultModules(): Record<ModuleId, boolean> {
  return {
    forum: false,
    members: false,
    payments: false,
    booking: false,
    cms: false,
    rbac: false,
    notifications: false,
    dataModel: false,
    apiGen: false,
    admin: true,
  };
}

declare global {
  var __tenantForgeStore: Tenant[] | undefined;
}

function getStore(): Tenant[] {
  if (!globalThis.__tenantForgeStore) {
    globalThis.__tenantForgeStore = [
      {
        id: "seed-1",
        slug: "demo-restaurant",
        name: "데모 음식점",
        modules: {
          ...defaultModules(),
          members: true,
          booking: true,
        },
        createdAt: new Date().toISOString(),
      },
      {
        id: "seed-2",
        slug: "demo-company",
        name: "데모 회사 소개",
        modules: {
          ...defaultModules(),
          forum: false,
          payments: false,
        },
        createdAt: new Date().toISOString(),
      },
    ];
  }
  return globalThis.__tenantForgeStore;
}

export function listTenants(): Tenant[] {
  return [...getStore()].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function getTenantBySlug(slug: string): Tenant | undefined {
  return getStore().find((t) => t.slug === slug);
}

export function getTenantById(id: string): Tenant | undefined {
  return getStore().find((t) => t.id === id);
}

function slugifyAscii(input: string): string {
  const s = input
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-")
    .slice(0, 48);
  return s;
}

/** 수동 슬러그: 영문·숫자·하이픈만 허용 */
export function normalizeManualSlug(slug: string): string | null {
  const s = slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  if (s.length < 2) return null;
  return s;
}

export function createTenant(name: string, slugHint?: string): Tenant {
  const store = getStore();
  let base = slugHint
    ? normalizeManualSlug(slugHint) ?? slugifyAscii(slugHint)
    : slugifyAscii(name);
  if (!base) base = `site-${crypto.randomUUID().slice(0, 8)}`;
  let slug = base;
  let n = 1;
  while (store.some((t) => t.slug === slug)) {
    slug = `${base}-${n++}`;
  }
  const tenant: Tenant = {
    id: crypto.randomUUID(),
    slug,
    name: name.trim(),
    modules: defaultModules(),
    createdAt: new Date().toISOString(),
  };
  store.push(tenant);
  return tenant;
}

export function setTenantModules(
  id: string,
  modules: Partial<Record<ModuleId, boolean>>,
): Tenant | undefined {
  const tenant = getTenantById(id);
  if (!tenant) return undefined;
  for (const key of MODULE_IDS) {
    if (key in modules) {
      if (key === "admin") {
        tenant.modules.admin = true;
        continue;
      }
      tenant.modules[key] = Boolean(modules[key]);
    }
  }
  tenant.modules.admin = true;
  return tenant;
}

export function enabledModuleRoutes(tenant: Tenant): ModuleId[] {
  return MODULE_IDS.filter((id) => tenant.modules[id]);
}

/** 공개 사이트 네비·홈 카드용 (관리자 모듈 제외) */
export function enabledPublicModuleRoutes(tenant: Tenant): ModuleId[] {
  return MODULE_IDS.filter((id) => tenant.modules[id] && id !== "admin");
}

export function deleteTenant(id: string): boolean {
  const store = getStore();
  const i = store.findIndex((t) => t.id === id);
  if (i === -1) return false;
  store.splice(i, 1);
  return true;
}
