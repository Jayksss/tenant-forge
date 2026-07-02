"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  canComposeForumPost,
  canPostForumAsGuest,
  canPostForumAsMember,
  getAccessSettings,
} from "@/lib/access-settings";
import { createForumPost } from "@/lib/forum";
import { getTenantMemberSession } from "@/lib/tenant-member-session";
import { getTenantBySlug } from "@/lib/tenant-store";

export async function createPublicForumPostAction(formData: FormData): Promise<void> {
  const tenantSlug = String(formData.get("tenantSlug") ?? "");
  const title = String(formData.get("title") ?? "");
  const body = String(formData.get("body") ?? "");
  const writerName = String(formData.get("writerName") ?? "");

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.modules.forum) return;

  const access = getAccessSettings(tenant);
  const session = await getTenantMemberSession(tenantSlug);

  if (!canComposeForumPost(access, session)) {
    redirect(`/t/${tenantSlug}/forum?error=auth`);
  }

  const guestPost = canPostForumAsGuest(access) && !session;
  const memberPost = canPostForumAsMember(access) && session;

  if (!guestPost && !memberPost) {
    redirect(`/t/${tenantSlug}/forum?error=auth`);
  }

  if (guestPost && !writerName.trim()) return;
  if (!title.trim() || !body.trim()) return;

  const post = await createForumPost(tenant.id, title, body, {
    name: guestPost ? writerName : undefined,
    memberEmail: memberPost ? session!.email : undefined,
  });

  revalidatePath(`/t/${tenantSlug}/forum`);
  revalidatePath(`/t/${tenant.slug}`);
  redirect(`/t/${tenantSlug}/forum/${post.id}`);
}
