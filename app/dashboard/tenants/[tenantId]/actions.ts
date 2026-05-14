"use server";

import { revalidatePath } from "next/cache";
import { setTenantModules } from "@/lib/tenant-store";
import { MODULE_IDS, type ModuleId } from "@/lib/modules";

export async function saveTenantModules(formData: FormData): Promise<void> {
  const id = String(formData.get("tenantId") ?? "");
  if (!id) return;

  const partial: Partial<Record<ModuleId, boolean>> = {};
  for (const m of MODULE_IDS) {
    if (m === "admin") continue;
    partial[m] = formData.get(m) === "on";
  }

  const tenant = setTenantModules(id, partial);
  if (!tenant) return;

  revalidatePath("/dashboard/tenants");
  revalidatePath(`/dashboard/tenants/${id}`);
  revalidatePath(`/dashboard/tenants/${id}/preview`);
  revalidatePath(`/t/${tenant.slug}`);
}
