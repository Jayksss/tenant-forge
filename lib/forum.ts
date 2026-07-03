import { prisma } from "./db";
import { formatDbId } from "./db-id";
import type { DbTx } from "./prisma-types";
import {
  activeTenantChildWhere,
  activeTenantWhere,
  tenantChildWhere,
  toChildDbId,
  toTenantDbId,
} from "./tenant-scope";
import type { ForumPost } from "./tenant-types";
function mapPost(row: {
  id: bigint;
  tenantId: bigint;
  title: string;
  body: string;
  writerName?: string | null;
  writerMemberEmail?: string | null;
  createdAt: Date;
}): ForumPost {
  return {
    id: formatDbId(row.id),
    tenantId: formatDbId(row.tenantId),
    title: row.title,
    body: row.body,
    writerName: row.writerName ?? null,
    writerMemberEmail: row.writerMemberEmail ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

async function getDefaultBoardId(tx: DbTx, tenantId: bigint): Promise<bigint> {
  const existing = await tx.boardMaster.findFirst({
    where: { ...activeTenantWhere(tenantId), boardCode: "default" },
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
      where: { ...activeTenantWhere(tenantId), boardCode: "default" },
    });
    if (raced) return raced.id;
    throw new Error("Failed to resolve default board");
  }
}
export const FORUM_PAGE_SIZE = 10;

export type ForumPostListResult = {
  posts: ForumPost[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export function parseForumPage(raw: string | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.floor(n);
}

export async function listForumPosts(tenantId: string): Promise<ForumPost[]> {
  const tid = toTenantDbId(tenantId);
  if (tid == null) return [];

  const rows = await prisma.forumPost.findMany({
    where: activeTenantWhere(tid),
    orderBy: { createdAt: "desc" },
  });
  return rows.map(mapPost);
}

export async function listForumPostsPaginated(
  tenantId: string,
  page = 1,
  pageSize = FORUM_PAGE_SIZE,
): Promise<ForumPostListResult> {
  const tid = toTenantDbId(tenantId);
  if (tid == null) {
    return { posts: [], total: 0, page: 1, pageSize, totalPages: 0 };
  }

  const safePage = Math.max(1, Math.floor(page) || 1);
  const take = Math.min(Math.max(1, pageSize), 100);

  const where = activeTenantWhere(tid);

  const total = await prisma.forumPost.count({ where });

  const totalPages = total === 0 ? 0 : Math.ceil(total / take);
  const currentPage =
    totalPages === 0 ? 1 : Math.min(safePage, totalPages);
  const skip = (currentPage - 1) * take;

  const rows = await prisma.forumPost.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip,
    take,
  });

  return {
    posts: rows.map(mapPost),
    total,
    page: currentPage,
    pageSize: take,
    totalPages,
  };
}

export async function getForumPost(
  tenantId: string,
  postId: string,
): Promise<ForumPost | null> {
  const tid = toTenantDbId(tenantId);
  const pid = toChildDbId(postId);
  if (tid == null || pid == null) return null;

  const row = await prisma.forumPost.findFirst({
    where: activeTenantChildWhere(tid, pid),
  });
  return row ? mapPost(row) : null;
}

export async function createForumPost(
  tenantId: string,
  title: string,
  body: string,
  writer?: { name?: string; memberEmail?: string },
): Promise<ForumPost> {
  const tid = toTenantDbId(tenantId);
  if (tid == null) throw new Error("Invalid tenant id");

  const row = await prisma.$transaction(async (tx) => {
    const boardId = await getDefaultBoardId(tx, tid);
    return tx.forumPost.create({
      data: {
        tenantId: tid,
        boardId,
        title: title.trim(),
        body: body.trim(),
        writerName: writer?.name?.trim().slice(0, 100) || null,
        writerMemberEmail: writer?.memberEmail?.trim().toLowerCase().slice(0, 255) || null,
      },
    });
  });

  return mapPost(row);
}
export async function deleteForumPost(
  tenantId: string,
  postId: string,
): Promise<boolean> {
  const tid = toTenantDbId(tenantId);
  const pid = toChildDbId(postId);
  if (tid == null || pid == null) return false;

  const result = await prisma.forumPost.deleteMany({
    where: tenantChildWhere(tid, pid),
  });
  return result.count > 0;
}
