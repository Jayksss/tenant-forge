import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import {
  getForumPost,
  listForumPostsPaginated,
  parseForumPage,
} from "@/lib/forum";
import { getPortalCsrfToken } from "@/lib/security/csrf";
import {
  canComposeForumPost,
  canPostForumAsGuest,
  canPostForumAsMember,
  getAccessSettings,
} from "@/lib/access-settings";
import { getTenantMemberSession } from "@/lib/tenant-member-session";
import { FORUM_COMPOSE_ERROR_MESSAGES, forumWriterLabel } from "@/lib/forum-display";
import type { Tenant } from "@/lib/tenant-types";
import { ForumComposeForm } from "@/components/tenant-site/forum-compose-form";
import { cn } from "@/lib/utils";

function formatPostDate(iso: string): string {
  return new Date(iso).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function ForumPageHeader({
  tenant,
  backHref,
  backLabel,
}: {
  tenant: Tenant;
  backHref: string;
  backLabel: string;
}) {
  return (
    <header>
      <Link
        href={backHref}
        className="inline-flex text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
      >
        {backLabel}
      </Link>
      <h1 className="mt-4 text-2xl font-semibold">소식 · 게시판</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        {tenant.name}의 공지와 소식입니다.
      </p>
    </header>
  );
}

function ForumPagination({
  basePath,
  page,
  totalPages,
  total,
}: {
  basePath: string;
  page: number;
  totalPages: number;
  total: number;
}) {
  if (totalPages <= 1) return null;

  const windowSize = 5;
  let start = Math.max(1, page - Math.floor(windowSize / 2));
  const end = Math.min(totalPages, start + windowSize - 1);
  start = Math.max(1, end - windowSize + 1);

  const pages: number[] = [];
  for (let i = start; i <= end; i++) pages.push(i);

  const href = (p: number) => (p === 1 ? basePath : `${basePath}?page=${p}`);

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-1.5 pt-2"
      aria-label="게시판 페이지"
    >
      {page > 1 ? (
        <Link
          href={href(page - 1)}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800/50"
        >
          이전
        </Link>
      ) : (
        <span className="rounded-lg border border-transparent px-3 py-1.5 text-sm text-zinc-400">
          이전
        </span>
      )}

      {start > 1 ? (
        <>
          <Link
            href={href(1)}
            className="min-w-9 rounded-lg border border-zinc-200 px-2 py-1.5 text-center text-sm hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800/50"
          >
            1
          </Link>
          {start > 2 ? (
            <span className="px-1 text-sm text-zinc-400">…</span>
          ) : null}
        </>
      ) : null}

      {pages.map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={cn(
            "min-w-9 rounded-lg border px-2 py-1.5 text-center text-sm",
            p === page
              ? "border-emerald-600 bg-emerald-600 font-semibold text-white"
              : "border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800/50",
          )}
        >
          {p}
        </Link>
      ))}

      {end < totalPages ? (
        <>
          {end < totalPages - 1 ? (
            <span className="px-1 text-sm text-zinc-400">…</span>
          ) : null}
          <Link
            href={href(totalPages)}
            className="min-w-9 rounded-lg border border-zinc-200 px-2 py-1.5 text-center text-sm hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800/50"
          >
            {totalPages}
          </Link>
        </>
      ) : null}

      {page < totalPages ? (
        <Link
          href={href(page + 1)}
          className="rounded-lg border border-zinc-200 px-3 py-1.5 text-sm text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800/50"
        >
          다음
        </Link>
      ) : (
        <span className="rounded-lg border border-transparent px-3 py-1.5 text-sm text-zinc-400">
          다음
        </span>
      )}

      <p className="w-full text-center text-xs text-zinc-500 dark:text-zinc-400">
        전체 {total.toLocaleString("ko-KR")}건 · {page}/{totalPages}페이지
      </p>
    </nav>
  );
}

export async function ForumPublic({
  tenant,
  page = 1,
  error,
}: {
  tenant: Tenant;
  page?: number;
  error?: string;
}) {
  const requestedPage = parseForumPage(String(page));
  const basePath = `/t/${tenant.slug}/forum`;

  const { posts, page: currentPage, totalPages, total } =
    await listForumPostsPaginated(tenant.id, requestedPage);

  if (total > 0 && requestedPage > totalPages) {
    redirect(`${basePath}?page=${totalPages}`);
  }
  if (requestedPage > 1 && total === 0) {
    redirect(basePath);
  }

  const access = getAccessSettings(tenant);
  const session = await getTenantMemberSession(tenant.slug);
  const csrfToken = await getPortalCsrfToken(tenant.slug);
  const canCompose = canComposeForumPost(access, session);
  const errorMessage = error
    ? FORUM_COMPOSE_ERROR_MESSAGES[error] ?? "글 등록에 실패했습니다."
    : null;

  return (
    <section className="space-y-8">
      <ForumPageHeader
        tenant={tenant}
        backHref={`/t/${tenant.slug}`}
        backLabel="← 홈으로"
      />

      {errorMessage ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
          {errorMessage}
        </p>
      ) : null}

      {canCompose && csrfToken ? (
        <ForumComposeForm
          tenant={tenant}
          session={session}
          guestAllowed={canPostForumAsGuest(access)}
          memberAllowed={canPostForumAsMember(access)}
          csrfToken={csrfToken}
        />
      ) : null}

      {posts.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 px-6 py-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          등록된 글이 없습니다.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/40">
            {posts.map((row) => (
              <li key={row.id}>
                <Link
                  href={`${basePath}/${row.id}`}
                  className="flex items-center gap-4 px-5 py-4 transition hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                      {row.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {forumWriterLabel(row)}
                    </p>
                  </div>
                  <time
                    dateTime={row.createdAt}
                    className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400"
                  >
                    {formatPostDate(row.createdAt)}
                  </time>
                  <ChevronRight
                    className="size-4 shrink-0 text-zinc-400 dark:text-zinc-500"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
          <ForumPagination
            basePath={basePath}
            page={currentPage}
            totalPages={totalPages}
            total={total}
          />
        </>
      )}
    </section>
  );
}

export async function ForumPublicDetail({
  tenant,
  postId,
}: {
  tenant: Tenant;
  postId: string;
}) {
  const post = await getForumPost(tenant.id, postId);
  if (!post) notFound();

  const listPath = `/t/${tenant.slug}/forum`;

  return (
    <section className="space-y-8">
      <ForumPageHeader
        tenant={tenant}
        backHref={listPath}
        backLabel="← 목록으로"
      />

      <article className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
        <header className="shrink-0 border-b border-zinc-100 px-6 py-5 sm:px-8 dark:border-zinc-800">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            {post.title}
          </h2>
          <time
            dateTime={post.createdAt}
            className="mt-2 block text-sm text-zinc-500 dark:text-zinc-400"
          >
            {formatPostDate(post.createdAt)}
            {" · "}
            {forumWriterLabel(post)}
          </time>
        </header>
        <div className="h-[min(480px,55vh)] overflow-y-auto px-6 py-6 sm:px-8">
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            {post.body}
          </div>
        </div>
      </article>
    </section>
  );
}
