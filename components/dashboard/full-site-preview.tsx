"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import Link from "next/link";
import type { PreviewPageEntry } from "@/lib/site-plan";
import { portalUrl, tenantPreviewUrl } from "@/lib/site-plan";
import { tenantStatusLabel, tenantStatusHint } from "@/lib/tenant-status-labels";
import { Tooltip } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  status: string;
  sitemap: PreviewPageEntry[];
  revision: string;
};

export function FullSitePreview({
  tenantId,
  tenantSlug,
  tenantName,
  status,
  sitemap,
  revision,
}: Props) {
  const [activeId, setActiveId] = useState(sitemap[0]?.id ?? "home");
  const [mode, setMode] = useState<"path" | "portal">("path");
  const [refreshTick, setRefreshTick] = useState(0);

  const cacheRevision = useMemo(
    () => `${revision}-${refreshTick}`,
    [revision, refreshTick],
  );

  const active = useMemo(
    () => sitemap.find((p) => p.id === activeId) ?? sitemap[0],
    [activeId, sitemap],
  );

  const pathPreviewSrc = active
    ? tenantPreviewUrl(tenantSlug, active.sitePath, {
        preview: true,
        revision: cacheRevision,
      })
    : tenantPreviewUrl(tenantSlug, "", {
        preview: true,
        revision: cacheRevision,
      });

  const portalPreviewSrc = active
    ? portalUrl(tenantSlug, active.sitePath, true, cacheRevision)
    : portalUrl(tenantSlug, "", true, cacheRevision);

  const iframeSrc = mode === "path" ? pathPreviewSrc : portalPreviewSrc;

  const activeIndex = sitemap.findIndex((p) => p.id === active?.id);
  const prev = activeIndex > 0 ? sitemap[activeIndex - 1] : null;
  const next =
    activeIndex >= 0 && activeIndex < sitemap.length - 1
      ? sitemap[activeIndex + 1]
      : null;

  const statusTyped = status === "published" ? "published" : "draft";

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)_260px]">
      <aside className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-sm">
        <h2 className="text-sm font-semibold text-foreground">페이지 목록</h2>
        <p className="text-xs text-muted-foreground">
          {tenantName} · {sitemap.length}개 화면
        </p>
        <ul className="max-h-[min(640px,70vh)] space-y-1 overflow-y-auto">
          {sitemap.map((page) => (
            <li key={page.id}>
              <Tooltip content={`${page.label} 화면을 아래에서 미리 봅니다.`} className="w-full">
                <button
                  type="button"
                  onClick={() => setActiveId(page.id)}
                  className={cn(
                    "w-full rounded-lg px-3 py-2 text-left text-sm transition",
                    page.id === active?.id
                      ? "bg-primary font-medium text-primary-foreground"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  {page.label}
                  <span
                    className={cn(
                      "mt-0.5 block font-mono text-[10px]",
                      page.id === active?.id
                        ? "text-primary-foreground/80"
                        : "text-muted-foreground",
                    )}
                  >
                    {page.sitePath || "/"}
                  </span>
                </button>
              </Tooltip>
            </li>
          ))}
        </ul>
      </aside>

      <section className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!prev}
              onClick={() => prev && setActiveId(prev.id)}
            >
              ← 이전
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!next}
              onClick={() => next && setActiveId(next.id)}
            >
              다음 →
            </Button>
            <Tooltip content="저장한 최신 내용을 다시 불러옵니다.">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRefreshTick((n) => n + 1)}
              >
                <RefreshCw className="size-3.5" aria-hidden />
                새로고침
              </Button>
            </Tooltip>
          </div>
          <div className="flex rounded-lg border border-border bg-card p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMode("path")}
              className={cn(
                "rounded-md px-2.5 py-1 transition-colors",
                mode === "path" && "bg-primary text-primary-foreground",
              )}
            >
              임시 주소
            </button>
            <button
              type="button"
              onClick={() => setMode("portal")}
              className={cn(
                "rounded-md px-2.5 py-1 transition-colors",
                mode === "portal" && "bg-primary text-primary-foreground",
              )}
            >
              실제 주소
            </button>
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-border bg-muted shadow-inner">
          <iframe
            key={iframeSrc}
            title={`${tenantName} 미리보기`}
            src={iframeSrc}
            className="h-[min(720px,75vh)] w-full bg-card"
          />
        </div>
        <p className="break-all font-mono text-xs text-muted-foreground">{iframeSrc}</p>
      </section>

      <aside className="space-y-4">
        <section className="rounded-xl border border-border bg-card p-4 shadow-sm">
          <h2 className="text-sm font-semibold text-foreground">작업 순서</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-sm text-muted-foreground">
            <li>
              <Link
                href={`/dashboard/tenants/${tenantId}/design`}
                className="font-medium text-primary hover:underline"
              >
                사이트 편집
              </Link>
              에서 홈·페이지를 수정한 뒤 <strong>저장</strong>
            </li>
            <li>
              위 <strong>새로고침</strong>으로 최신 내용 반영
            </li>
            <li>
              <Link
                href={`/dashboard/tenants/${tenantId}/publish`}
                className="font-medium text-primary hover:underline"
              >
                사이트 설정
              </Link>
              에서 공개로 전환
            </li>
          </ol>
        </section>
        <section className="rounded-xl border border-warning/30 bg-warning-muted p-4 text-sm">
          <Tooltip content={tenantStatusHint(statusTyped)}>
            <p className="font-medium text-foreground">
              공개 상태: {tenantStatusLabel(statusTyped)}
            </p>
          </Tooltip>
          <p className="mt-1 text-xs text-muted-foreground">
            편집 후 저장하지 않으면 미리보기에 반영되지 않습니다.
          </p>
        </section>
      </aside>
    </div>
  );
}
