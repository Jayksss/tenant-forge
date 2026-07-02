import Link from "next/link";
import { redirect } from "next/navigation";
import { BookingScheduleEditor } from "@/components/dashboard/booking-schedule-editor";
import { BookingCancelControl } from "@/components/dashboard/booking-cancel-control";
import {
  BookingAdminCalendar,
  bookingAdminListHref,
  parseBookingAdminMonth,
} from "@/components/dashboard/booking-admin-calendar";
import { BookingAdminPagination } from "@/components/dashboard/booking-admin-pagination";
import {
  getBookingSettings,
  getBookingCountsByDateInMonth,
  listBookingEntriesPaginated,
  parseBookingAdminPage,
} from "@/lib/booking";
import { tenantFormResetKey } from "@/lib/form-reset-key";
import type { Tenant } from "@/lib/tenant-types";
import { SectionCard } from "@/components/ui/section-card";

type Props = {
  tenant: Tenant;
  page: number;
  dateFilter?: string | null;
  monthParam?: string;
};

export async function BookingAdminSection({
  tenant,
  page: requestedPage,
  dateFilter,
  monthParam,
}: Props) {
  const settings = getBookingSettings(tenant.sitePlan);
  const { year, month } = parseBookingAdminMonth(monthParam);

  const {
    entries,
    page,
    totalPages,
    total,
  } = await listBookingEntriesPaginated(tenant.id, {
    page: requestedPage,
    dateYmd: dateFilter,
  });

  if (total > 0 && requestedPage > totalPages) {
    redirect(
      bookingAdminListHref(tenant.id, {
        year,
        month,
        date: dateFilter,
        page: totalPages,
      }),
    );
  }

  const countsByDate = await getBookingCountsByDateInMonth(tenant.id, year, month);

  const listTitle = dateFilter
    ? `${dateFilter} 예약 (${total}건)`
    : "접수된 예약";

  return (
    <div className="space-y-8">
      <SectionCard
        title={listTitle}
        description="방문자가 공개 예약 페이지에서 신청한 내역입니다. 달력에서 날짜별로 볼 수 있습니다."
      >
        <details className="group rounded-xl border border-border bg-muted/20">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium marker:content-none [&::-webkit-details-marker]:hidden">
            <span className="text-foreground group-open:text-primary">
              달력으로 보기
            </span>
            <span className="ml-2 text-xs font-normal text-muted-foreground">
              (접기/펼치기)
            </span>
          </summary>
          <div className="border-t border-border px-4 pb-4 pt-3">
            <BookingAdminCalendar
              tenantId={tenant.id}
              year={year}
              month={month}
              countsByDate={countsByDate}
              selectedDate={dateFilter}
              page={page}
            />
          </div>
        </details>

        {dateFilter ? (
          <div className="mt-4 flex justify-end">
            <Link
              href={bookingAdminListHref(tenant.id, { year, month, page: 1 })}
              className="text-sm font-medium text-primary hover:underline"
            >
              전체 예약 보기
            </Link>
          </div>
        ) : null}

        <ul className="mt-4 divide-y divide-border">
          {entries.map((entry) => {
            const when = new Date(entry.slotStart);
            const slotLabel = when.toLocaleString("ko-KR", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            });
            return (
              <li
                key={entry.id}
                className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0"
              >
                <div>
                  <p className="font-medium">{entry.guestName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {slotLabel}
                    {entry.guestPhone ? ` · ${entry.guestPhone}` : ""}
                    {entry.memberEmail ? ` · ${entry.memberEmail}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    접수: {new Date(entry.createdAt).toLocaleString("ko-KR")} ·
                    예약번호 {entry.id}
                  </p>
                </div>
                <BookingCancelControl
                  tenantId={tenant.id}
                  entryId={entry.id}
                  guestName={entry.guestName}
                  slotLabel={slotLabel}
                />
              </li>
            );
          })}
          {entries.length === 0 && (
            <li className="py-4 text-sm text-muted-foreground">
              {dateFilter
                ? "해당 날짜에 접수된 예약이 없습니다."
                : "접수된 예약이 없습니다."}
            </li>
          )}
        </ul>

        <BookingAdminPagination
          tenantId={tenant.id}
          page={page}
          totalPages={totalPages}
          total={total}
          year={year}
          month={month}
          date={dateFilter}
        />
      </SectionCard>

      <SectionCard
        title="예약 일정 설정"
        description="영업시간·막기 구간·공휴일·특정 날짜를 설정합니다. 공개 예약 페이지에 바로 반영됩니다."
      >
        <BookingScheduleEditor
          key={tenantFormResetKey(tenant)}
          tenantId={tenant.id}
          initialSettings={settings}
        />
      </SectionCard>
    </div>
  );
}
