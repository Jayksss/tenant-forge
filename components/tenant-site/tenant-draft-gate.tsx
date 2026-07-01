import Link from "next/link";
import type { Tenant } from "@/lib/tenant-types";

export function TenantDraftGate({ tenant }: { tenant: Tenant }) {
  return (
    <section className="mx-auto max-w-lg py-24 text-center">
      <p className="text-sm font-medium text-amber-700 dark:text-amber-400">
        준비 중
      </p>
      <h1 className="mt-2 text-2xl font-semibold">{tenant.name}</h1>
      <p className="mt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        이 사이트는 아직 <strong>공개되지 않았습니다</strong>. 운영자가 공개
        설정에서 공개로 바꾸기 전까지 일반 방문자에게는 보이지 않습니다.
      </p>
      <Link
        href={`/dashboard/tenants/${tenant.id}/publish`}
        className="mt-8 inline-flex rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
      >
        공개 설정으로 이동
      </Link>
    </section>
  );
}
