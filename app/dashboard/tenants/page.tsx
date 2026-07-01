import Link from "next/link";
import { listTenants } from "@/lib/tenant-store";
import { MODULE_LABELS, type ModuleId } from "@/lib/modules";
import { DeleteTenantControl } from "@/components/delete-tenant-control";

export const dynamic = "force-dynamic";

function moduleBadges(modules: Record<ModuleId, boolean>) {
  return (Object.keys(MODULE_LABELS) as ModuleId[])
    .filter((id) => modules[id])
    .map((id) => (
      <span
        key={id}
        className="inline-flex rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
      >
        {MODULE_LABELS[id]}
      </span>
    ));
}

function statusBadge(status: string) {
  const published = status === "published";
  return (
    <span
      className={
        published
          ? "rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
          : "rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-900 dark:bg-amber-950 dark:text-amber-200"
      }
    >
      {published ? "published" : "draft"}
    </span>
  );
}

export default async function TenantsListPage() {
  const tenants = await listTenants();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">테넌트</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            생성한 서비스(테넌트) 목록과 모듈 구성을 관리합니다.
          </p>
        </div>
        <Link
          href="/dashboard/tenants/new"
          className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          새 테넌트
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-800/40 dark:text-zinc-400">
            <tr>
              <th className="px-4 py-3 font-medium">이름</th>
              <th className="px-4 py-3 font-medium">슬러그</th>
              <th className="px-4 py-3 font-medium">상태</th>
              <th className="px-4 py-3 font-medium">모듈</th>
              <th className="w-48 px-4 py-3 text-right font-medium">작업</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {tenants.map((t) => (
              <tr key={t.id} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/30">
                <td className="px-4 py-3 font-medium">{t.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                  {t.slug}
                </td>
                <td className="px-4 py-3">{statusBadge(t.status)}</td>
                <td className="px-4 py-3">
                  <span className="flex flex-wrap gap-1">{moduleBadges(t.modules)}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Link
                      href={`/dashboard/tenants/${t.id}/preview`}
                      className="text-sm text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      미리보기
                    </Link>
                    <Link
                      href={`/dashboard/tenants/${t.id}`}
                      className="text-sm text-zinc-700 hover:underline dark:text-zinc-300"
                    >
                      편집
                    </Link>
                    <DeleteTenantControl tenantId={t.id} compact />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tenants.length === 0 && (
          <p className="px-4 py-8 text-center text-sm text-zinc-500">
            테넌트가 없습니다. 새로 만들거나{" "}
            <code className="font-mono text-xs">npm run db:seed</code> 를 실행하세요.
          </p>
        )}
      </div>
    </div>
  );
}
