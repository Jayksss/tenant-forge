import { prisma } from "./db";
import { formatDbId, parseDbId } from "./db-id";
import type { DbTx } from "./prisma-types";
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

async function getDefaultBoardId(tx: DbTx, tenantId: bigint): Promise<bigint> {
  const existing = await tx.boardMaster.findFirst({
    where: { tenantId, boardCode: "default", useYn: "Y" },
  });
  if (existing) return existing.id;

  try {
    const created = await tx.boardMaster.create({
      data: {
        tenantId,
        boardCode: "default",
        boardName: "공지·소식",
      },
    });
    return created.id;
  } catch {
    const raced = await tx.boardMaster.findFirst({
      where: { tenantId, boardCode: "default", useYn: "Y" },
    });
    if (raced) return raced.id;
    throw new Error("Failed to resolve default board");
  }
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

export async function getForumPost(
  tenantId: string,
  postId: string,
): Promise<ForumPost | null> {
  const tid = parseDbId(tenantId);
  const pid = parseDbId(postId);
  if (tid == null || pid == null) return null;

  const row = await prisma.forumPost.findFirst({
    where: { id: pid, tenantId: tid, useYn: "Y" },
  });
  return row ? mapPost(row) : null;
}

export async function createForumPost(
  tenantId: string,
  title: string,
  body: string,
): Promise<ForumPost> {
  const tid = parseDbId(tenantId);
  if (tid == null) throw new Error("Invalid tenant id");

  const row = await prisma.$transaction(async (tx) => {
    const boardId = await getDefaultBoardId(tx, tid);
    return tx.forumPost.create({
      data: {
        tenantId: tid,
        boardId,
        title: title.trim(),
        body: body.trim(),
      },
    });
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
