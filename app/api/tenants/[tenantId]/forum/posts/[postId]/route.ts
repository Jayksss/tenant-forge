import { NextResponse } from "next/server";
import { deleteForumPost } from "@/lib/forum";
import {
  requirePlatformApiOrigin,
  requirePlatformApiUser,
} from "@/lib/security/require-platform-api";
import { requireTenantById } from "@/lib/tenant-api";

type Ctx = { params: Promise<{ tenantId: string; postId: string }> };

export async function DELETE(request: Request, context: Ctx) {
  const origin = requirePlatformApiOrigin(request);
  if (origin instanceof NextResponse) return origin;

  const auth = await requirePlatformApiUser();
  if (auth instanceof NextResponse) return auth;

  const { tenantId, postId } = await context.params;
  const tenant = await requireTenantById(tenantId);
  if (tenant instanceof NextResponse) return tenant;

  const ok = await deleteForumPost(tenantId, postId);
  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
