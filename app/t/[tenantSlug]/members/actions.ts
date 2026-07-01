"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  clearTenantMemberSession,
  setTenantMemberSession,
} from "@/lib/tenant-member-session";
import { getTenantBySlug } from "@/lib/tenant-store";

export async function memberSignInAction(formData: FormData): Promise<void> {
  const slug = String(formData.get("tenantSlug") ?? "");
  const email = String(formData.get("email") ?? "");
  if (!slug || !email.trim()) return;

  const tenant = await getTenantBySlug(slug);
  if (!tenant?.modules.members) return;

  await setTenantMemberSession(slug, email);
  revalidatePath(`/t/${slug}/members`);
  redirect(`/t/${slug}/members`);
}

export async function memberSignOutAction(formData: FormData): Promise<void> {
  const slug = String(formData.get("tenantSlug") ?? "");
  if (!slug) return;

  await clearTenantMemberSession(slug);
  revalidatePath(`/t/${slug}/members`);
  redirect(`/t/${slug}/members`);
}
