import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getForumPost, listForumPosts } from "@/lib/forum";
import type { Tenant } from "@/lib/tenant-types";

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

export async function ForumPublic({ tenant }: { tenant: Tenant }) {
  const posts = await listForumPosts(tenant.id);
  const basePath = `/t/${tenant.slug}/forum`;

  return (
    <section className="space-y-8">
      <ForumPageHeader
        tenant={tenant}
        backHref={`/t/${tenant.slug}`}
        backLabel="← 홈으로"
      />

      {posts.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 px-6 py-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          등록된 글이 없습니다.
        </p>
      ) : (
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

      <article className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-900/40">
        <header className="border-b border-zinc-100 pb-5 dark:border-zinc-800">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
            {post.title}
          </h2>
          <time
            dateTime={post.createdAt}
            className="mt-2 block text-sm text-zinc-500 dark:text-zinc-400"
          >
            {formatPostDate(post.createdAt)}
          </time>
        </header>
        <div className="whitespace-pre-wrap pt-6 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
          {post.body}
        </div>
      </article>
    </section>
  );
}
