"use server";

import { revalidatePath } from "next/cache";
import { createForumPost, deleteForumPost } from "@/lib/forum";
import { validateForumPostInput } from "@/lib/validation/forum-public";
import { getTenantById } from "@/lib/tenant-store";

function revalidateForumPaths(tenantId: string, slug: string, postId?: string) {
  revalidatePath(`/dashboard/tenants/${tenantId}`);
  revalidatePath(`/dashboard/tenants/${tenantId}/forum`);
  revalidatePath(`/t/${slug}/forum`);
  revalidatePath(`/t/${slug}`);
  if (postId) {
    revalidatePath(`/t/${slug}/forum/${postId}`);
  }
}

export async function createForumPostAction(
  formData: FormData,
): Promise<{ ok: boolean; error?: string }> {
  const tenantId = String(formData.get("tenantId") ?? "");
  if (!tenantId) {
    return { ok: false, error: "사이트 정보를 찾을 수 없습니다." };
  }

  const tenant = await getTenantById(tenantId);
  if (!tenant?.modules.forum) {
    return { ok: false, error: "게시판 기능이 꺼져 있습니다." };
  }

  const validated = validateForumPostInput({
    tenantSlug: tenant.slug,
    title: String(formData.get("title") ?? ""),
    body: String(formData.get("body") ?? ""),
    writerName: "",
  });
  if (!validated.ok) {
    return { ok: false, error: validated.error };
  }

  const { title, body } = validated.value;
  await createForumPost(tenantId, title, body, { name: "관리자" });
  revalidateForumPaths(tenantId, tenant.slug);
  return { ok: true };
}

export async function deleteForumPostAction(formData: FormData): Promise<void> {
  const tenantId = String(formData.get("tenantId") ?? "");
  const postId = String(formData.get("postId") ?? "");
  if (!tenantId || !postId) return;

  const tenant = await getTenantById(tenantId);
  if (!tenant) return;

  await deleteForumPost(tenantId, postId);
  revalidateForumPaths(tenantId, tenant.slug, postId);
}
