import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { getTenantAnalytics } from "@/lib/analytics";
import { AnalyticsDashboard } from "@/components/dashboard/analytics-dashboard";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ days?: string }>;
};

function parseDays(raw: string | undefined): number {
  const n = Number(raw);
  if (n === 7 || n === 14 || n === 30) return n;
  return 14;
}

export default async function TenantAnalyticsPage({
  params,
  searchParams,
}: Props) {
  const { tenantId } = await params;
  const { days: daysRaw } = await searchParams;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  const days = parseDays(daysRaw);
  let summary;
  try {
    summary = await getTenantAnalytics(tenant.id, days);
  } catch {
    summary = {
      periodDays: days,
      totalViews: 0,
      uniqueVisitors: 0,
      todayViews: 0,
      todayVisitors: 0,
      daily: [],
      browsers: [],
      devices: [],
    };
  }

  if (!summary) notFound();

  const filledSummary = {
    ...summary,
    daily:
      summary.daily.length > 0
        ? summary.daily
        : Array.from({ length: days }, (_, i) => {
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            d.setDate(d.getDate() - (days - 1 - i));
            return {
              date: d.toISOString().slice(0, 10),
              views: 0,
              visitors: 0,
            };
          }),
  };

  return (
    <div className="space-y-4">
      <header>
        <h2 className="text-xl font-semibold text-foreground">접속 통계</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {tenant.name} 공개 사이트의 방문자 수, 브라우저, PC·모바일 비율을
          확인합니다.
        </p>
      </header>

      <AnalyticsDashboard
        tenantId={tenant.id}
        summary={filledSummary}
        selectedDays={days}
      />
    </div>
  );
}
