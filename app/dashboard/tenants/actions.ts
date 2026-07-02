"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { deleteTenant, getTenantById } from "@/lib/tenant-store";

export async function deleteTenantAction(formData: FormData): Promise<void> {
  const id = String(formData.get("tenantId") ?? "");
  if (!id) redirect("/dashboard");

  const tenant = await getTenantById(id);
  if (!tenant) redirect("/dashboard");

  await deleteTenant(id);

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/tenants/${id}`);
  revalidatePath(`/dashboard/tenants/${id}/preview`);
  revalidatePath(`/t/${tenant.slug}`);

  redirect("/dashboard");
}
