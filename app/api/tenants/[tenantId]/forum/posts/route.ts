import { NextResponse } from "next/server";
import { createForumPost, listForumPosts } from "@/lib/forum";
import {
  requirePlatformApiOrigin,
  requirePlatformApiUser,
} from "@/lib/security/require-platform-api";
import { requireTenantById } from "@/lib/tenant-api";
import { validateForumPostInput } from "@/lib/validation/forum-public";

type Ctx = { params: Promise<{ tenantId: string }> };

export async function GET(_request: Request, context: Ctx) {
  const auth = await requirePlatformApiUser();
  if (auth instanceof NextResponse) return auth;

  const { tenantId } = await context.params;
  const tenant = await requireTenantById(tenantId);
  if (tenant instanceof NextResponse) return tenant;
  if (!tenant.modules.forum) {
    return NextResponse.json({ error: "Forum module disabled" }, { status: 403 });
  }
  const posts = await listForumPosts(tenantId);
  return NextResponse.json({ posts });
}

export async function POST(request: Request, context: Ctx) {
  const origin = requirePlatformApiOrigin(request);
  if (origin instanceof NextResponse) return origin;

  const auth = await requirePlatformApiUser();
  if (auth instanceof NextResponse) return auth;

  const { tenantId } = await context.params;
  const tenant = await requireTenantById(tenantId);
  if (tenant instanceof NextResponse) return tenant;
  if (!tenant.modules.forum) {
    return NextResponse.json({ error: "Forum module disabled" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const validated = validateForumPostInput({
    tenantSlug: tenant.slug,
    title: String((body as { title?: unknown }).title ?? ""),
    body: String((body as { body?: unknown }).body ?? ""),
    writerName: "",
  });
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const post = await createForumPost(
    tenantId,
    validated.value.title,
    validated.value.body,
  );
  return NextResponse.json({ post }, { status: 201 });
}
