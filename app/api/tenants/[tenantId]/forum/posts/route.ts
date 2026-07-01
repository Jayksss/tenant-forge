import { NextResponse } from "next/server";
import { createForumPost, listForumPosts } from "@/lib/forum";
import { getTenantById } from "@/lib/tenant-store";

type Ctx = { params: Promise<{ tenantId: string }> };

export async function GET(_request: Request, context: Ctx) {
  const { tenantId } = await context.params;
  const tenant = await getTenantById(tenantId);
  if (!tenant) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!tenant.modules.forum) {
    return NextResponse.json({ error: "Forum module disabled" }, { status: 403 });
  }
  const posts = await listForumPosts(tenantId);
  return NextResponse.json({ posts });
}

export async function POST(request: Request, context: Ctx) {
  const { tenantId } = await context.params;
  const tenant = await getTenantById(tenantId);
  if (!tenant) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!tenant.modules.forum) {
    return NextResponse.json({ error: "Forum module disabled" }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const title = (body as { title?: unknown }).title;
  const content = (body as { body?: unknown }).body;
  if (typeof title !== "string" || !title.trim()) {
    return NextResponse.json({ error: "title is required" }, { status: 400 });
  }
  if (typeof content !== "string" || !content.trim()) {
    return NextResponse.json({ error: "body is required" }, { status: 400 });
  }

  const post = await createForumPost(tenantId, title, content);
  return NextResponse.json({ post }, { status: 201 });
}
