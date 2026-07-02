"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ForumPostMode, GuestMemberMode } from "@/lib/access-settings";
import { normalizeAccessSettings } from "@/lib/access-settings";
import { getTenantById, updateSitePlan } from "@/lib/tenant-store";

export async function saveTenantAccessSettings(formData: FormData): Promise<void> {
  const tenantId = String(formData.get("tenantId") ?? "");
  if (!tenantId) return;

  const tenant = await getTenantById(tenantId);
  if (!tenant) return;

  const booking = String(formData.get("bookingAccess") ?? "");
  const forumPost = String(formData.get("forumPostAccess") ?? "");

  const access = normalizeAccessSettings({
    booking:
      booking === "guest" || booking === "members" || booking === "both"
        ? (booking as GuestMemberMode)
        : tenant.sitePlan.access?.booking,
    forumPost:
      forumPost === "admin" ||
      forumPost === "guest" ||
      forumPost === "members" ||
      forumPost === "both"
        ? (forumPost as ForumPostMode)
        : tenant.sitePlan.access?.forumPost,
  });

  const plan = { ...tenant.sitePlan, access };
  const updated = await updateSitePlan(tenantId, plan);
  if (!updated) return;

  revalidatePath(`/dashboard/tenants/${tenantId}/modules`);
  revalidatePath(`/t/${updated.slug}`);
  revalidatePath(`/t/${updated.slug}/booking`);
  revalidatePath(`/t/${updated.slug}/forum`);
  redirect(`/dashboard/tenants/${tenantId}/modules?accessSaved=1`);
}
