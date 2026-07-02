import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatDateYmd } from "@/lib/booking-settings";
import { cn } from "@/lib/utils";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

type Props = {
  tenantId: string;
  year: number;
  month: number;
  countsByDate: Record<string, number>;
  selectedDate?: string | null;
  page?: number;
};

function buildHref(
  tenantId: string,
  params: { year: number; month: number; date?: string | null; page?: number },
): string {
  const base = `/dashboard/tenants/${tenantId}/booking`;
  const q = new URLSearchParams();
  q.set("month", `${params.year}-${String(params.month + 1).padStart(2, "0")}`);
  if (params.date) q.set("date", params.date);
  if (params.page && params.page > 1) q.set("page", String(params.page));
  const qs = q.toString();
  return qs ? `${base}?${qs}` : base;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function BookingAdminCalendar({
  tenantId,
  year,
  month,
  countsByDate,
  selectedDate,
  page = 1,
}: Props) {
  const first = new Date(year, month, 1);
  const totalDays = daysInMonth(year, month);
  const startPad = first.getDay();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) cells.push(d);

  const prevMonth = month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 };
  const nextMonth = month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 };

  return (
    <div className="rounded-xl border border-border bg-muted/20 p-4">
      <div className="flex items-center justify-between gap-2">
        <Link
          href={buildHref(tenantId, {
            year: prevMonth.year,
            month: prevMonth.month,
            date: selectedDate,
            page,
          })}
          className="rounded-lg border border-border p-1.5 hover:bg-background"
          aria-label="이전 달"
        >
          <ChevronLeft className="size-4" />
        </Link>
        <p className="text-sm font-semibold">
          {year}년 {month + 1}월
        </p>
        <Link
          href={buildHref(tenantId, {
            year: nextMonth.year,
            month: nextMonth.month,
            date: selectedDate,
            page,
          })}
          className="rounded-lg border border-border p-1.5 hover:bg-background"
          aria-label="다음 달"
        >
          <ChevronRight className="size-4" />
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
        {WEEKDAYS.map((d) => (
          <div key={d} className="py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          if (day == null) {
            return <div key={`empty-${i}`} className="min-h-[3.25rem]" />;
          }
          const date = new Date(year, month, day);
          const ymd = formatDateYmd(date);
          const count = countsByDate[ymd] ?? 0;
          const selected = selectedDate === ymd;
          const today = formatDateYmd(new Date()) === ymd;

          return (
            <div
              key={ymd}
              className={cn(
                "flex min-h-[3.25rem] flex-col items-center justify-center rounded-lg border px-0.5 py-1 text-center",
                selected
                  ? "border-primary bg-primary/10"
                  : "border-transparent bg-background/60",
                today && !selected && "ring-1 ring-primary/40",
              )}
            >
              <span className="text-xs font-semibold">{day}</span>
              {count > 0 ? (
                <>
                  <span className="mt-0.5 text-[10px] text-muted-foreground">{count}건</span>
                  <Link
                    href={buildHref(tenantId, { year, month, date: ymd, page: 1 })}
                    className="mt-0.5 rounded px-1.5 py-0.5 text-[10px] font-medium text-primary hover:bg-primary/10"
                  >
                    보기
                  </Link>
                </>
              ) : (
                <span className="mt-1 text-[10px] text-transparent">·</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function parseBookingAdminMonth(
  raw: string | undefined,
  fallback = new Date(),
): { year: number; month: number } {
  if (raw && /^\d{4}-\d{2}$/.test(raw)) {
    const [y, m] = raw.split("-").map(Number);
    if (y >= 2000 && m >= 1 && m <= 12) {
      return { year: y, month: m - 1 };
    }
  }
  return { year: fallback.getFullYear(), month: fallback.getMonth() };
}

export function bookingAdminListHref(
  tenantId: string,
  opts?: { year?: number; month?: number; date?: string | null; page?: number },
): string {
  const now = new Date();
  return buildHref(tenantId, {
    year: opts?.year ?? now.getFullYear(),
    month: opts?.month ?? now.getMonth(),
    date: opts?.date,
    page: opts?.page,
  });
}
