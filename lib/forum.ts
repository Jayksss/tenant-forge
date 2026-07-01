import { prisma } from "./db";
import { formatDbId, parseDbId } from "./db-id";
import type { ForumPost } from "./tenant-types";

function mapPost(row: {
  id: bigint;
  tenantId: bigint;
  title: string;
  body: string;
  createdAt: Date;
}): ForumPost {
  return {
    id: formatDbId(row.id),
    tenantId: formatDbId(row.tenantId),
    title: row.title,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
  };
}

async function getDefaultBoardId(tenantId: bigint): Promise<bigint> {
  const existing = await prisma.boardMaster.findFirst({
    where: { tenantId, boardCode: "default", useYn: "Y" },
  });
  if (existing) return existing.id;

  const created = await prisma.boardMaster.create({
    data: {
      tenantId,
      boardCode: "default",
      boardName: "공지·소식",
    },
  });
  return created.id;
}

export async function listForumPosts(tenantId: string): Promise<ForumPost[]> {
  const tid = parseDbId(tenantId);
  if (tid == null) return [];

  const rows = await prisma.forumPost.findMany({
    where: { tenantId: tid, useYn: "Y" },
    orderBy: { createdAt: "desc" },
  });
  return rows.map(mapPost);
}

export async function createForumPost(
  tenantId: string,
  title: string,
  body: string,
): Promise<ForumPost> {
  const tid = parseDbId(tenantId);
  if (tid == null) throw new Error("Invalid tenant id");

  const boardId = await getDefaultBoardId(tid);
  const row = await prisma.forumPost.create({
    data: {
      tenantId: tid,
      boardId,
      title: title.trim(),
      body: body.trim(),
    },
  });
  return mapPost(row);
}

export async function deleteForumPost(
  tenantId: string,
  postId: string,
): Promise<boolean> {
  const tid = parseDbId(tenantId);
  const pid = parseDbId(postId);
  if (tid == null || pid == null) return false;

  const result = await prisma.forumPost.deleteMany({
    where: { id: pid, tenantId: tid },
  });
  return result.count > 0;
}
