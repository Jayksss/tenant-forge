"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import type { PreviewPageEntry } from "@/lib/site-plan";
import { portalUrl, tenantPreviewUrl } from "@/lib/site-plan";
import { tenantStatusLabel, tenantStatusHint } from "@/lib/tenant-status-labels";
import { Tooltip } from "@/components/ui/tooltip";

type Props = {
  tenantId: string;
  tenantSlug: string;
  tenantName: string;
  status: string;
  sitemap: PreviewPageEntry[];
  /** DB updatedAt — iframe 캐시 무효화 */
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
      <aside className="space-y-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-semibold">페이지 목록</h2>
        <p className="text-xs text-zinc-500">{tenantName} · {sitemap.length}개 화면</p>
        <ul className="max-h-[min(640px,70vh)] space-y-1 overflow-y-auto">
          {sitemap.map((page) => (
            <li key={page.id}>
              <Tooltip content={`${page.label} 화면을 아래에서 미리 봅니다.`} className="w-full">
                <button type="button" onClick={() => setActiveId(page.id)} className={`w-full rounded-lg px-3 py-2 text-left text-sm transition ${page.id === active?.id ? "bg-emerald-600 font-medium text-white" : "text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}>
                  {page.label}
                  <span className={`mt-0.5 block font-mono text-[10px] ${page.id === active?.id ? "text-emerald-100" : "text-zinc-400"}`}>{page.sitePath || "/"}</span>
                </button>
              </Tooltip>
            </li>
          ))}
        </ul>
      </aside>
      <section className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <Tooltip content="목록에서 이전 페이지를 봅니다.">
              <button type="button" disabled={!prev} onClick={() => prev && setActiveId(prev.id)} className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm disabled:opacity-40 dark:border-zinc-600">← 이전</button>
            </Tooltip>
            <Tooltip content="목록에서 다음 페이지를 봅니다.">
              <button type="button" disabled={!next} onClick={() => next && setActiveId(next.id)} className="rounded-lg border border-zinc-300 px-3 py-1.5 text-sm disabled:opacity-40 dark:border-zinc-600">다음 →</button>
            </Tooltip>
            <Tooltip content="저장한 최신 내용을 다시 불러옵니다.">
              <button
                type="button"
                onClick={() => setRefreshTick((n) => n + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-sm hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
              >
                <RefreshCw className="size-3.5" />
                새로고침
              </button>
            </Tooltip>
          </div>
          <div className="flex rounded-lg border border-zinc-200 p-0.5 text-xs dark:border-zinc-700">
            <Tooltip content="편집용 임시 주소(/t/...)로 미리 봅니다.">
              <button type="button" onClick={() => setMode("path")} className={`rounded-md px-2.5 py-1 ${mode === "path" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : ""}`}>임시 주소로 보기</button>
            </Tooltip>
            <Tooltip content="공개 후 사용할 실제 주소(서브도메인)로 미리 봅니다.">
              <button type="button" onClick={() => setMode("portal")} className={`rounded-md px-2.5 py-1 ${mode === "portal" ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : ""}`}>실제 주소로 보기</button>
            </Tooltip>
          </div>
        </div>
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 shadow-inner dark:border-zinc-800 dark:bg-zinc-900">
          <iframe key={iframeSrc} title={`${tenantName} 미리보기`} src={iframeSrc} className="h-[min(720px,75vh)] w-full bg-white dark:bg-zinc-950" />
        </div>
        <p className="break-all font-mono text-xs text-zinc-500">{iframeSrc}</p>
      </section>
      <aside className="space-y-4">
        <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="text-sm font-semibold">작업 순서</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-4 text-sm text-zinc-600 dark:text-zinc-400">
            <li><a href={`/dashboard/tenants/${tenantId}/editor`} className="text-emerald-700 hover:underline dark:text-emerald-400">화면 꾸미기</a>에서 홈을 수정한 뒤 <strong>저장</strong></li>
            <li><a href={`/dashboard/tenants/${tenantId}/site-plan`} className="text-emerald-700 hover:underline dark:text-emerald-400">페이지·메뉴</a>에서 메뉴·추가 페이지 설정</li>
            <li>위 <strong>새로고침</strong>으로 최신 내용 반영</li>
            <li><strong>공개 설정</strong>에서 공개로 전환</li>
          </ol>
        </section>
        <section className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-sm dark:border-amber-900/50 dark:bg-amber-950/30">
          <Tooltip content={tenantStatusHint(statusTyped)}>
            <p className="font-medium text-amber-950 dark:text-amber-100">
              공개 상태: {tenantStatusLabel(statusTyped)}
            </p>
          </Tooltip>
          <p className="mt-1 text-xs text-amber-900/90 dark:text-amber-200/90">화면 꾸미기에서 저장하지 않으면 미리보기에 반영되지 않습니다.</p>
        </section>
      </aside>
    </div>
  );
}
