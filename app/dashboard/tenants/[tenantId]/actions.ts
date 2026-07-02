"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createForumPost, deleteForumPost } from "@/lib/forum";
import { MODULE_IDS, type ModuleId } from "@/lib/modules";
import {
  getTenantById,
  setTenantModules,
  updateTenantProfile,
} from "@/lib/tenant-store";
import type { TenantStatus } from "@/lib/tenant-types";

export async function saveTenantModules(formData: FormData): Promise<void> {
  const id = String(formData.get("tenantId") ?? "");
  if (!id) return;

  const partial: Partial<Record<ModuleId, boolean>> = {};
  for (const m of MODULE_IDS) {
    if (m === "admin") continue;
    partial[m] = formData.get(m) === "on";
  }

  const tenant = await setTenantModules(id, partial);
  if (!tenant) return;

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/tenants/${id}`);
  revalidatePath(`/dashboard/tenants/${id}/design`);
  revalidatePath(`/dashboard/tenants/${id}/modules`);
  revalidatePath(`/dashboard/tenants/${id}/publish`);
  revalidatePath(`/dashboard/tenants/${id}/forum`);
  revalidatePath(`/dashboard/tenants/${id}/booking`);
  revalidatePath(`/dashboard/tenants/${id}/editor`);
  revalidatePath(`/dashboard/tenants/${id}/site-plan`);
  revalidatePath(`/dashboard/tenants/${id}/preview`);
  revalidatePath(`/t/${tenant.slug}`);
  redirect(`/dashboard/tenants/${id}/modules?saved=1`);
}

export async function saveTenantProfile(formData: FormData): Promise<void> {
  const id = String(formData.get("tenantId") ?? "");
  if (!id) return;

  const status = String(formData.get("status") ?? "");
  const primaryColor = String(formData.get("primaryColor") ?? "");
  const tagline = String(formData.get("tagline") ?? "");
  const name = String(formData.get("name") ?? "");

  const patch: {
    status?: TenantStatus;
    primaryColor?: string;
    tagline?: string | null;
    name?: string;
  } = {};

  if (status === "draft" || status === "published") patch.status = status;
  if (primaryColor.match(/^#[0-9a-fA-F]{6}$/)) patch.primaryColor = primaryColor;
  patch.tagline = tagline.trim() || null;
  if (name.trim()) patch.name = name.trim();

  const tenant = await updateTenantProfile(id, patch);
  if (!tenant) return;

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/tenants/${id}`);
  revalidatePath(`/dashboard/tenants/${id}/design`);
  revalidatePath(`/dashboard/tenants/${id}/modules`);
  revalidatePath(`/dashboard/tenants/${id}/publish`);
  revalidatePath(`/dashboard/tenants/${id}/forum`);
  revalidatePath(`/dashboard/tenants/${id}/booking`);
  revalidatePath(`/dashboard/tenants/${id}/editor`);
  revalidatePath(`/dashboard/tenants/${id}/site-plan`);
  revalidatePath(`/dashboard/tenants/${id}/preview`);
  revalidatePath(`/t/${tenant.slug}`);
  redirect(`/dashboard/tenants/${id}/publish?saved=1`);
}

export async function createForumPostAction(formData: FormData): Promise<void> {
  const tenantId = String(formData.get("tenantId") ?? "");
  const title = String(formData.get("title") ?? "");
  const body = String(formData.get("body") ?? "");
  if (!tenantId || !title.trim() || !body.trim()) return;

  const tenant = await getTenantById(tenantId);
  if (!tenant?.modules.forum) return;

  await createForumPost(tenantId, title, body);

  revalidatePath(`/dashboard/tenants/${tenantId}`);
  revalidatePath(`/dashboard/tenants/${tenantId}/forum`);
  revalidatePath(`/t/${tenant.slug}/forum`);
  revalidatePath(`/t/${tenant.slug}`);
}

export async function deleteForumPostAction(formData: FormData): Promise<void> {
  const tenantId = String(formData.get("tenantId") ?? "");
  const postId = String(formData.get("postId") ?? "");
  if (!tenantId || !postId) return;

  const tenant = await getTenantById(tenantId);
  if (!tenant) return;

  await deleteForumPost(tenantId, postId);

  revalidatePath(`/dashboard/tenants/${tenantId}`);
  revalidatePath(`/dashboard/tenants/${tenantId}/forum`);
  revalidatePath(`/t/${tenant.slug}/forum`);
  revalidatePath(`/t/${tenant.slug}`);
}
