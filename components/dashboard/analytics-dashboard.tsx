import Link from "next/link";
import type { TenantAnalyticsSummary } from "@/lib/analytics";
import { SectionCard } from "@/components/ui/section-card";
import { cn } from "@/lib/utils";

const PERIOD_OPTIONS = [7, 14, 30] as const;

const BAR_COLORS = [
  "bg-primary",
  "bg-emerald-500",
  "bg-sky-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-rose-500",
];

function formatShortDate(iso: string): string {
  const [, month, day] = iso.split("-");
  return `${Number(month)}/${Number(day)}`;
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <SectionCard className="!p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-foreground">
        {value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      ) : null}
    </SectionCard>
  );
}

function BreakdownBars({
  title,
  items,
}: {
  title: string;
  items: TenantAnalyticsSummary["browsers"];
}) {
  const max = Math.max(...items.map((i) => i.count), 1);

  return (
    <SectionCard title={title}>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">아직 수집된 데이터가 없습니다.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={item.code}>
              <div className="mb-1 flex items-center justify-between gap-2 text-sm">
                <span className="font-medium text-foreground">{item.label}</span>
                <span className="tabular-nums text-muted-foreground">
                  {item.count.toLocaleString("ko-KR")} ({item.pct}%)
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full transition-all",
                    BAR_COLORS[index % BAR_COLORS.length],
                  )}
                  style={{ width: `${Math.max((item.count / max) * 100, item.count > 0 ? 4 : 0)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

function DailyTrendChart({ daily }: { daily: TenantAnalyticsSummary["daily"] }) {
  const maxViews = Math.max(...daily.map((d) => d.views), 1);

  return (
    <SectionCard
      title="일별 추이"
      description="페이지 조회수(막대)와 순 방문자 수(숫자)입니다."
    >
      {daily.every((d) => d.views === 0) ? (
        <p className="text-sm text-muted-foreground">
          선택한 기간에 접속 기록이 없습니다. 공개 사이트를 방문하면 데이터가
          쌓입니다.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <div className="flex min-w-[640px] items-end gap-1.5 pb-2">
            {daily.map((point) => (
              <div
                key={point.date}
                className="group flex min-w-0 flex-1 flex-col items-center gap-1"
              >
                <span className="text-[10px] tabular-nums text-muted-foreground opacity-0 transition group-hover:opacity-100">
                  {point.visitors}
                </span>
                <div
                  className="w-full rounded-t-md bg-primary/80 transition group-hover:bg-primary"
                  style={{
                    height: `${Math.max((point.views / maxViews) * 120, point.views > 0 ? 6 : 2)}px`,
                  }}
                  title={`${point.date}: 조회 ${point.views}, 방문 ${point.visitors}`}
                />
                <span className="text-[10px] text-muted-foreground">
                  {formatShortDate(point.date)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-sm bg-primary/80" />
              페이지 조회
            </span>
            <span>막대 위 숫자: 순 방문자(세션)</span>
          </div>
        </div>
      )}
    </SectionCard>
  );
}

type Props = {
  tenantId: string;
  summary: TenantAnalyticsSummary;
  selectedDays: number;
};

export function AnalyticsDashboard({
  tenantId,
  summary,
  selectedDays,
}: Props) {
  const base = `/dashboard/tenants/${tenantId}/analytics`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          공개 사이트 방문 데이터를 수집합니다. 관리자 미리보기(
          <code className="text-xs">?tfPreview=1</code>)는 집계에서 제외됩니다.
        </p>
        <div className="flex rounded-lg border border-border bg-card p-1 text-sm">
          {PERIOD_OPTIONS.map((days) => (
            <Link
              key={days}
              href={days === 14 ? base : `${base}?days=${days}`}
              className={cn(
                "rounded-md px-3 py-1.5 font-medium transition",
                selectedDays === days
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {days}일
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="오늘 조회"
          value={summary.todayViews.toLocaleString("ko-KR")}
          hint={`순 방문 ${summary.todayVisitors.toLocaleString("ko-KR")}명`}
        />
        <StatCard
          label={`${summary.periodDays}일 조회`}
          value={summary.totalViews.toLocaleString("ko-KR")}
        />
        <StatCard
          label="순 방문자"
          value={summary.uniqueVisitors.toLocaleString("ko-KR")}
          hint="기간 내 고유 세션 수"
        />
        <StatCard
          label="평균 일 조회"
          value={
            summary.periodDays > 0
              ? Math.round(summary.totalViews / summary.periodDays).toLocaleString(
                  "ko-KR",
                )
              : "0"
          }
        />
      </div>

      <DailyTrendChart daily={summary.daily} />

      <div className="grid gap-6 lg:grid-cols-2">
        <BreakdownBars title="브라우저" items={summary.browsers} />
        <BreakdownBars title="기기 (PC / 모바일)" items={summary.devices} />
      </div>
    </div>
  );
}
