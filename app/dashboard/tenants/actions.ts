"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteTenant, getTenantById } from "@/lib/tenant-store";

export async function deleteTenantAction(formData: FormData): Promise<void> {
  const id = String(formData.get("tenantId") ?? "");
  if (!id) redirect("/dashboard/tenants");

  const tenant = await getTenantById(id);
  if (!tenant) redirect("/dashboard/tenants");

  await deleteTenant(id);

  revalidatePath("/dashboard/tenants");
  revalidatePath(`/dashboard/tenants/${id}`);
  revalidatePath(`/dashboard/tenants/${id}/preview`);
  revalidatePath(`/t/${tenant.slug}`);

  redirect("/dashboard/tenants");
}
