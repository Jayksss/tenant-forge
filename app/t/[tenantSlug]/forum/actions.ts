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
import { guardPublicMutation } from "@/lib/security/public-guard";
import { PUBLIC_RATE_LIMITS } from "@/lib/security/rate-limit";
import { validateForumPostInput } from "@/lib/validation/forum-public";
import { getTenantMemberSession } from "@/lib/tenant-member-session";
import { getTenantBySlug } from "@/lib/tenant-store";

export async function createPublicForumPostAction(formData: FormData): Promise<void> {
  const tenantSlug = String(formData.get("tenantSlug") ?? "");

  const guard = await guardPublicMutation({
    scope: "forum:post",
    tenantSlug,
    formData,
    rateLimit: PUBLIC_RATE_LIMITS.forumPost,
  });
  if (!guard.ok) {
    redirect(`/t/${tenantSlug}/forum?error=security`);
  }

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

  const validated = validateForumPostInput(
    {
      tenantSlug,
      title: String(formData.get("title") ?? ""),
      body: String(formData.get("body") ?? ""),
      writerName: String(formData.get("writerName") ?? ""),
    },
    { requireWriterName: guestPost },
  );
  if (!validated.ok) {
    redirect(`/t/${tenantSlug}/forum?error=validation`);
  }

  const { title, body, writerName } = validated.value;

  const post = await createForumPost(tenant.id, title, body, {
    name: guestPost ? writerName : undefined,
    memberEmail: memberPost ? session!.email : undefined,
  });

  revalidatePath(`/t/${tenantSlug}/forum`);
  revalidatePath(`/t/${tenant.slug}`);
  redirect(`/t/${tenantSlug}/forum/${post.id}`);
}
