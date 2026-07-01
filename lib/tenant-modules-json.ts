import { MODULE_IDS, type ModuleId } from "./modules";

export function defaultModulesRecord(): Record<ModuleId, boolean> {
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

export function parseModulesJson(json: string): Record<ModuleId, boolean> {
  const base = defaultModulesRecord();
  try {
    const parsed = JSON.parse(json) as Partial<Record<ModuleId, boolean>>;
    for (const id of MODULE_IDS) {
      if (id in parsed) base[id] = id === "admin" ? true : Boolean(parsed[id]);
    }
  } catch {
    /* keep defaults */
  }
  base.admin = true;
  return base;
}

export function serializeModules(modules: Record<ModuleId, boolean>): string {
  const out = { ...modules, admin: true };
  return JSON.stringify(out);
}
