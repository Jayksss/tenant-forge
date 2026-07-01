import Link from "next/link";
import { getTenantMemberSession } from "@/lib/tenant-member-session";
import type { Tenant } from "@/lib/tenant-types";
import {
  memberSignInAction,
  memberSignOutAction,
} from "@/app/t/[tenantSlug]/members/actions";

export async function MembersPublic({ tenant }: { tenant: Tenant }) {
  const session = await getTenantMemberSession(tenant.slug);

  return (
    <section className="space-y-8">
      <header>
        <Link
          href={`/t/${tenant.slug}`}
          className="inline-flex text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← 홈으로
        </Link>
        <h1 className="mt-4 text-2xl font-semibold">회원</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          테넌트 <span className="font-mono">{tenant.slug}</span> 스코프 세션
          (쿠키, 데모).
        </p>
      </header>

      {session ? (
        <article className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-6 dark:border-emerald-900/50 dark:bg-emerald-950/30">
          <p className="text-sm font-medium text-emerald-900 dark:text-emerald-100">
            로그인됨
          </p>
          <p className="mt-1 font-mono text-sm text-emerald-800 dark:text-emerald-200">
            {session.email}
          </p>
          <form action={memberSignOutAction} className="mt-4">
            <input type="hidden" name="tenantSlug" value={tenant.slug} />
            <button
              type="submit"
              className="rounded-lg border border-emerald-300 px-4 py-2 text-sm font-medium hover:bg-white dark:border-emerald-700 dark:hover:bg-emerald-950"
            >
              로그아웃
            </button>
          </form>
        </article>
      ) : (
        <ul className="grid list-none gap-6 p-0 sm:grid-cols-2">
          <li className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/40">
            <form action={memberSignInAction}>
              <h2 className="font-medium">로그인</h2>
              <input type="hidden" name="tenantSlug" value={tenant.slug} />
              <label className="mt-4 block space-y-1.5">
                <span className="text-xs text-zinc-500">이메일</span>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </label>
              <button
                type="submit"
                className="mt-4 w-full rounded-lg bg-zinc-900 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
              >
                로그인
              </button>
            </form>
          </li>
          <li className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/40">
            <h2 className="font-medium">회원가입</h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              데모에서는 로그인과 동일하게 이메일만 저장합니다.
            </p>
          </li>
        </ul>
      )}
    </section>
  );
}
