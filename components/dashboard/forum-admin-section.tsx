import {
  createForumPostAction,
  deleteForumPostAction,
} from "@/app/dashboard/tenants/[tenantId]/actions";
import { listForumPosts } from "@/lib/forum";
import type { Tenant } from "@/lib/tenant-types";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip } from "@/components/ui/tooltip";

export async function ForumAdminSection({ tenant }: { tenant: Tenant }) {
  if (!tenant.modules.forum) return null;

  const posts = await listForumPosts(tenant.id);

  return (
    <SectionCard
      title="게시판 관리"
      description="방문자에게 보이는 게시판 글을 작성·삭제합니다."
    >
      <form
        key={`forum-create-${posts.map((p) => p.id).join(",")}`}
        action={createForumPostAction}
        className="space-y-4"
      >
        <input type="hidden" name="tenantId" value={tenant.id} />
        <FormField label="제목">
          <Input name="title" required />
        </FormField>
        <FormField label="본문">
          <Textarea name="body" required rows={3} />
        </FormField>
        <Tooltip content="작성한 글이 공개 게시판에 바로 올라갑니다.">
          <Button type="submit" variant="primary">
            글 올리기
          </Button>
        </Tooltip>
      </form>

      <ul className="mt-8 divide-y divide-border">
        {posts.map((post) => (
          <li
            key={post.id}
            className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0"
          >
            <div>
              <p className="font-medium">{post.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{post.body}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(post.createdAt).toLocaleString("ko-KR")}
              </p>
            </div>
            <form action={deleteForumPostAction}>
              <input type="hidden" name="tenantId" value={tenant.id} />
              <input type="hidden" name="postId" value={post.id} />
              <Tooltip content="게시판에서 이 글을 영구 삭제합니다.">
                <Button type="submit" variant="ghost" size="sm" className="text-destructive">
                  삭제
                </Button>
              </Tooltip>
            </form>
          </li>
        ))}
        {posts.length === 0 && (
          <li className="py-4 text-sm text-muted-foreground">등록된 글이 없습니다.</li>
        )}
      </ul>
    </SectionCard>
  );
}
