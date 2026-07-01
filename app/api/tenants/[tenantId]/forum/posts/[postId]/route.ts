import { NextResponse } from "next/server";
import { deleteForumPost } from "@/lib/forum";
import { getTenantById } from "@/lib/tenant-store";

type Ctx = { params: Promise<{ tenantId: string; postId: string }> };

export async function DELETE(_request: Request, context: Ctx) {
  const { tenantId, postId } = await context.params;
  const tenant = await getTenantById(tenantId);
  if (!tenant) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const ok = await deleteForumPost(tenantId, postId);
  if (!ok) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
