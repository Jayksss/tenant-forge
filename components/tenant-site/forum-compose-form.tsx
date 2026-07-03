import Link from "next/link";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { TenantMemberSession } from "@/lib/tenant-member-session";
import type { Tenant } from "@/lib/tenant-types";
import { createPublicForumPostAction } from "@/app/t/[tenantSlug]/forum/actions";

type Props = {
  tenant: Tenant;
  session: TenantMemberSession | null;
  guestAllowed: boolean;
  memberAllowed: boolean;
  csrfToken: string;
};

export function ForumComposeForm({
  tenant,
  session,
  guestAllowed,
  memberAllowed,
  csrfToken,
}: Props) {
  const showGuestName = guestAllowed && !session;
  const needsLogin = !session && memberAllowed && !guestAllowed;

  return (
    <details className="group rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40">
      <summary className="cursor-pointer list-none px-5 py-4 text-sm font-medium marker:content-none [&::-webkit-details-marker]:hidden">
        <span className="text-emerald-700 group-open:text-emerald-800 dark:text-emerald-400">
          + 글 작성
        </span>
        {guestAllowed && memberAllowed ? (
          <span className="mt-1 block text-xs font-normal text-zinc-500">
            비회원·회원 모두 작성할 수 있습니다.
          </span>
        ) : null}
      </summary>
      <form action={createPublicForumPostAction} className="space-y-4 border-t border-zinc-100 px-5 py-5 dark:border-zinc-800">
        <input type="hidden" name="csrfToken" value={csrfToken} />
        <input type="hidden" name="tenantSlug" value={tenant.slug} />
        {session && memberAllowed ? (
          <p className="text-xs text-zinc-500">
            작성자: <span className="font-mono">{session.email}</span>
          </p>
        ) : null}
        {showGuestName ? (
          <FormField label="이름" htmlFor="forum-writer-name" className="gap-2">
            <Input
              id="forum-writer-name"
              name="writerName"
              required
              placeholder="홍길동"
            />
          </FormField>
        ) : null}
        {!needsLogin ? (
          <>
            <FormField label="제목" htmlFor="forum-post-title" className="gap-2">
              <Input id="forum-post-title" name="title" required maxLength={300} />
            </FormField>
            <FormField label="내용" htmlFor="forum-post-body" className="gap-2">
              <Textarea
                id="forum-post-body"
                name="body"
                required
                rows={6}
                className="min-h-[8rem]"
              />
            </FormField>
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              등록
            </button>
          </>
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            글을 작성하려면{" "}
            <Link
              href={`/t/${tenant.slug}/members`}
              className="font-medium text-emerald-700 underline dark:text-emerald-400"
            >
              로그인
            </Link>
            이 필요합니다.
          </p>
        )}
      </form>
    </details>
  );
}
