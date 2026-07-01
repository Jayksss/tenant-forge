import Link from "next/link";
import { listForumPosts } from "@/lib/forum";
import type { Tenant } from "@/lib/tenant-types";

export async function ForumPublic({ tenant }: { tenant: Tenant }) {
  const posts = await listForumPosts(tenant.id);

  return (
    <section className="space-y-8">
      <header>
        <Link
          href={`/t/${tenant.slug}`}
          className="inline-flex text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← 홈으로
        </Link>
        <h1 className="mt-4 text-2xl font-semibold">소식 · 게시판</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {tenant.name}의 공지와 소식입니다.
        </p>
      </header>
      {posts.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-zinc-300 px-6 py-10 text-center text-sm text-zinc-500 dark:border-zinc-700">
          등록된 글이 없습니다.
        </p>
      ) : (
        <ul className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/40">
          {posts.map((row) => (
            <li key={row.id} className="px-5 py-4">
              <p className="text-xs text-zinc-500">
                {new Date(row.createdAt).toLocaleDateString("ko-KR")}
              </p>
              <p className="mt-1 font-medium text-zinc-900 dark:text-zinc-100">
                {row.title}
              </p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {row.body}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
