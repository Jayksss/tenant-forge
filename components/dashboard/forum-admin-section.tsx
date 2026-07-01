import {
  createForumPostAction,
  deleteForumPostAction,
} from "@/app/dashboard/tenants/[tenantId]/actions";
import { listForumPosts } from "@/lib/forum";
import type { Tenant } from "@/lib/tenant-types";
import { Tooltip } from "@/components/ui/tooltip";

export async function ForumAdminSection({ tenant }: { tenant: Tenant }) {
  if (!tenant.modules.forum) return null;

  const posts = await listForumPosts(tenant.id);

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-semibold">게시판 관리</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        방문자에게 보이는 게시판 글을 작성·삭제합니다.
      </p>

      <form action={createForumPostAction} className="mt-6 space-y-3">
        <input type="hidden" name="tenantId" value={tenant.id} />
        <label className="block space-y-1">
          <span className="text-sm font-medium">제목</span>
          <input
            name="title"
            required
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">본문</span>
          <textarea
            name="body"
            required
            rows={3}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        <Tooltip content="작성한 글이 공개 게시판에 바로 올라갑니다.">
          <button
            type="submit"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
          >
            글 올리기
          </button>
        </Tooltip>
      </form>

      <ul className="mt-8 divide-y divide-zinc-100 dark:divide-zinc-800">
        {posts.map((post) => (
          <li
            key={post.id}
            className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0"
          >
            <div>
              <p className="font-medium">{post.title}</p>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                {post.body}
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                {new Date(post.createdAt).toLocaleString("ko-KR")}
              </p>
            </div>
            <form action={deleteForumPostAction}>
              <input type="hidden" name="tenantId" value={tenant.id} />
              <input type="hidden" name="postId" value={post.id} />
              <Tooltip content="게시판에서 이 글을 영구 삭제합니다.">
                <button
                  type="submit"
                  className="text-sm text-red-700 hover:underline dark:text-red-400"
                >
                  삭제
                </button>
              </Tooltip>
            </form>
          </li>
        ))}
        {posts.length === 0 && (
          <li className="py-4 text-sm text-zinc-500">등록된 글이 없습니다.</li>
        )}
      </ul>
    </section>
  );
}
