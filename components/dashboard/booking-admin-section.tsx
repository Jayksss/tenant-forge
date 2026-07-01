import { cancelBookingEntryAction } from "@/app/dashboard/tenants/[tenantId]/booking/actions";
import { BookingScheduleEditor } from "@/components/dashboard/booking-schedule-editor";
import { getBookingSettings, listBookingEntries } from "@/lib/booking";
import type { Tenant } from "@/lib/tenant-types";
import { Tooltip } from "@/components/ui/tooltip";

export async function BookingAdminSection({ tenant }: { tenant: Tenant }) {
  const settings = getBookingSettings(tenant.sitePlan);
  const entries = await listBookingEntries(tenant.id);

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold">예약 일정 설정</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          영업시간·막기 구간·공휴일·특정 날짜를 설정합니다. 공개 예약 페이지에
          바로 반영됩니다.
        </p>
        <BookingScheduleEditor tenantId={tenant.id} initialSettings={settings} />
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold">접수된 예약</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          방문자가 공개 예약 페이지에서 신청한 내역입니다.
        </p>

        <ul className="mt-6 divide-y divide-zinc-100 dark:divide-zinc-800">
          {entries.map((entry) => {
            const when = new Date(entry.slotStart);
            return (
              <li
                key={entry.id}
                className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0"
              >
                <div>
                  <p className="font-medium">{entry.guestName}</p>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {when.toLocaleString("ko-KR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
                    {entry.guestPhone ? ` · ${entry.guestPhone}` : ""}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    접수:{" "}
                    {new Date(entry.createdAt).toLocaleString("ko-KR")}
                  </p>
                </div>
                <form action={cancelBookingEntryAction}>
                  <input type="hidden" name="tenantId" value={tenant.id} />
                  <input type="hidden" name="entryId" value={entry.id} />
                  <Tooltip content="이 예약을 취소하고 해당 시간 자리를 다시 엽니다.">
                    <button
                      type="submit"
                      className="text-sm text-red-700 hover:underline dark:text-red-400"
                    >
                      취소
                    </button>
                  </Tooltip>
                </form>
              </li>
            );
          })}
          {entries.length === 0 && (
            <li className="py-4 text-sm text-zinc-500">접수된 예약이 없습니다.</li>
          )}
        </ul>
      </section>
    </div>
  );
}
