import Link from "next/link";
import { listTenants } from "@/lib/tenant-store";
import { portalHost } from "@/lib/site-plan";
import { formatRelativeTime } from "@/lib/format-relative-time";
import { MODULE_LABELS, type ModuleId } from "@/lib/modules";
import { DeleteTenantControl } from "@/components/delete-tenant-control";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { tenantStatusLabel } from "@/lib/tenant-status-labels";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

function moduleBadges(modules: Record<ModuleId, boolean>) {
  return (Object.keys(MODULE_LABELS) as ModuleId[])
    .filter((id) => modules[id])
    .map((id) => (
      <Badge key={id} variant="secondary">
        {MODULE_LABELS[id]}
      </Badge>
    ));
}

export default async function SitesPage() {
  const tenants = await listTenants();

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">내 사이트</h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            만든 사이트 목록과 사용 중인 기능을 한곳에서 봅니다.
          </p>
        </div>
        <Tooltip content="새 웹사이트·서비스를 처음부터 만듭니다.">
          <Button variant="primary" asChild>
            <Link href="/dashboard/services/new">새 사이트 만들기</Link>
          </Button>
        </Tooltip>
      </div>

      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
            <tr>
              <th className="px-4 py-3 font-medium">서비스명</th>
              <th className="px-4 py-3 font-medium">사이트 주소</th>
              <th className="px-4 py-3 font-medium">공개 상태</th>
              <th className="px-4 py-3 font-medium">사용 기능</th>
              <th className="px-4 py-3 font-medium">수정</th>
              <th className="w-48 px-4 py-3 text-right font-medium">작업</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {tenants.map((t) => {
              const running = t.status === "published";
              return (
                <tr
                  key={t.id}
                  className="hover:bg-zinc-50/80 dark:hover:bg-zinc-900/40"
                >
                  <td className="px-4 py-3 font-medium">{t.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                    {portalHost(t.slug)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-xs">
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          running ? "bg-emerald-500" : "animate-pulse bg-amber-400",
                        )}
                      />
                      {tenantStatusLabel(t.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="flex flex-wrap gap-1">{moduleBadges(t.modules)}</span>
                  </td>
                  <td className="px-4 py-3 text-zinc-500">
                    {formatRelativeTime(t.updatedAt)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Tooltip content="방문자에게 보일 화면을 페이지별로 확인합니다.">
                        <Link
                          href={`/dashboard/tenants/${t.id}/preview`}
                          className="text-sm text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                          미리보기
                        </Link>
                      </Tooltip>
                      <Tooltip content="페이지·기능·공개 설정 등을 관리합니다.">
                        <Link
                          href={`/dashboard/tenants/${t.id}`}
                          className="text-sm text-zinc-700 hover:underline dark:text-zinc-300"
                        >
                          관리
                        </Link>
                      </Tooltip>
                      <DeleteTenantControl tenantId={t.id} compact />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {tenants.length === 0 && (
          <p className="px-4 py-12 text-center text-sm text-zinc-500">
            사이트가 없습니다.{" "}
            <Link
              href="/dashboard/services/new"
              className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              첫 사이트 만들기
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
