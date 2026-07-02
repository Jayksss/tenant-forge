"use client";

import { useState } from "react";
import Link from "next/link";
import { LayoutGrid, List } from "lucide-react";
import type { Tenant } from "@/lib/tenant-types";
import { ServiceCard } from "@/components/platform/service-card";
import { ServicesEmptyState } from "@/components/platform/services-empty-state";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Tooltip } from "@/components/ui/tooltip";
import { DeleteTenantControl } from "@/components/delete-tenant-control";
import { portalHost } from "@/lib/site-plan";
import { formatRelativeTime } from "@/lib/format-relative-time";
import { MODULE_LABELS, type ModuleId } from "@/lib/modules";
import { tenantStatusLabel } from "@/lib/tenant-status-labels";
import { cn } from "@/lib/utils";

type View = "cards" | "list";

type Props = {
  tenants: Tenant[];
};

function moduleBadges(modules: Record<ModuleId, boolean>) {
  return (Object.keys(MODULE_LABELS) as ModuleId[])
    .filter((id) => modules[id])
    .map((id) => (
      <Badge key={id} variant="secondary">
        {MODULE_LABELS[id]}
      </Badge>
    ));
}

export function SitesDashboard({ tenants }: Props) {
  const [view, setView] = useState<View>("cards");

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="내 사이트"
        description="만든 사이트를 한곳에서 보고, 편집·미리보기·공개 설정으로 이동할 수 있습니다."
        actions={
          <>
            <div
              className="inline-flex rounded-lg border border-border bg-card p-0.5"
              role="group"
              aria-label="보기 방식"
            >
              <Tooltip content="카드로 빠르게 열기">
                <button
                  type="button"
                  aria-pressed={view === "cards"}
                  onClick={() => setView("cards")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    view === "cards"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <LayoutGrid className="size-3.5" aria-hidden />
                  카드
                </button>
              </Tooltip>
              <Tooltip content="목록에서 상태·기능 확인">
                <button
                  type="button"
                  aria-pressed={view === "list"}
                  onClick={() => setView("list")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                    view === "list"
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <List className="size-3.5" aria-hidden />
                  목록
                </button>
              </Tooltip>
            </div>
            <Tooltip content="새 웹사이트·서비스를 처음부터 만듭니다.">
              <Button variant="primary" asChild>
                <Link href="/dashboard/services/new">새 사이트 만들기</Link>
              </Button>
            </Tooltip>
          </>
        }
      />

      {tenants.length === 0 ? (
        <ServicesEmptyState />
      ) : view === "cards" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tenants.map((tenant) => (
            <ServiceCard key={tenant.id} tenant={tenant} />
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    서비스명
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    사이트 주소
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    공개 상태
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    사용 기능
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    수정
                  </th>
                  <th scope="col" className="w-40 px-4 py-3 text-right font-medium">
                    작업
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {tenants.map((t) => {
                  const running = t.status === "published";
                  return (
                    <tr key={t.id} className="hover:bg-muted/40">
                      <td className="px-4 py-3 font-medium">{t.name}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                        {portalHost(t.slug)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-xs">
                          <span
                            className={cn(
                              "size-2 rounded-full",
                              running ? "bg-success" : "animate-pulse bg-warning",
                            )}
                            aria-hidden
                          />
                          {tenantStatusLabel(t.status)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="flex flex-wrap gap-1">
                          {moduleBadges(t.modules)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {formatRelativeTime(t.updatedAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Tooltip content="사이트 관리 화면으로 이동합니다.">
                            <Link
                              href={`/dashboard/tenants/${t.id}`}
                              className="text-sm font-medium text-primary hover:underline"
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
          </div>
        </div>
      )}
    </div>
  );
}
