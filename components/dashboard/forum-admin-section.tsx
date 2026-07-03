import Link from "next/link";
import { redirect } from "next/navigation";
import {
  forumPostModeLabel,
  getAccessSettings,
} from "@/lib/access-settings";
import {
  FORUM_PAGE_SIZE,
  listForumPostsPaginated,
  parseForumPage,
} from "@/lib/forum";
import { forumWriterBadge, forumWriterLabel } from "@/lib/forum-display";
import type { Tenant } from "@/lib/tenant-types";
import { ForumAdminComposeForm } from "@/components/dashboard/forum-admin-compose-form";
import { ForumAdminPagination, forumAdminListHref } from "@/components/dashboard/forum-admin-pagination";
import { ForumDeleteControl } from "@/components/dashboard/forum-delete-control";
import { SectionCard } from "@/components/ui/section-card";

const BADGE_LABELS: Record<ReturnType<typeof forumWriterBadge>, string> = {
  admin: "관리자",
  member: "회원",
  guest: "비회원",
  legacy: "운영",
};

type Props = {
  tenant: Tenant;
  page?: number;
};

export async function ForumAdminSection({ tenant, page = 1 }: Props) {
  if (!tenant.modules.forum) return null;

  const requestedPage = parseForumPage(String(page));
  const { posts, page: currentPage, totalPages, total } =
    await listForumPostsPaginated(tenant.id, requestedPage, FORUM_PAGE_SIZE);

  if (total > 0 && requestedPage > totalPages) {
    redirect(forumAdminListHref(tenant.id, totalPages));
  }
  if (requestedPage > 1 && total === 0) {
    redirect(forumAdminListHref(tenant.id, 1));
  }

  const access = getAccessSettings(tenant);
  const publicPreview = `/t/${tenant.slug}/forum`;

  return (
    <div className="space-y-8">
      <SectionCard
        title="게시판 관리"
        description="방문자에게 보이는 게시판 글을 작성·삭제합니다."
      >
        <p className="mb-4 text-sm text-muted-foreground">
          공개 작성:{" "}
          <span className="font-medium text-foreground">
            {forumPostModeLabel(access.forumPost)}
          </span>
          {" · "}
          <Link href={`/dashboard/tenants/${tenant.id}/modules`} className="text-primary hover:underline">
            이용 방식 변경
          </Link>
          {" · "}
          <Link href={publicPreview} className="text-primary hover:underline" target="_blank" rel="noreferrer">
            공개 게시판 보기
          </Link>
        </p>

        <ForumAdminComposeForm tenantId={tenant.id} />

        <ul className="mt-8 divide-y divide-border">
          {posts.map((post) => {
            const badge = forumWriterBadge(post);
            return (
              <li
                key={post.id}
                className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{post.title}</p>
                    <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                      {BADGE_LABELS[badge]}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{post.body}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {new Date(post.createdAt).toLocaleString("ko-KR")}
                    {" · "}
                    {forumWriterLabel(post)}
                    {" · "}
                    <Link
                      href={`${publicPreview}/${post.id}`}
                      className="text-primary hover:underline"
                      target="_blank"
                      rel="noreferrer"
                    >
                      공개 보기
                    </Link>
                  </p>
                </div>
                <ForumDeleteControl
                  tenantId={tenant.id}
                  postId={post.id}
                  title={post.title}
                />
              </li>
            );
          })}
          {posts.length === 0 && (
            <li className="py-4 text-sm text-muted-foreground">등록된 글이 없습니다.</li>
          )}
        </ul>

        <ForumAdminPagination
          tenantId={tenant.id}
          page={currentPage}
          totalPages={totalPages}
          total={total}
        />
      </SectionCard>
    </div>
  );
}
