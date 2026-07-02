import { cancelBookingEntryAction } from "@/app/dashboard/tenants/[tenantId]/booking/actions";
import { BookingScheduleEditor } from "@/components/dashboard/booking-schedule-editor";
import { getBookingSettings, listBookingEntries } from "@/lib/booking";
import { tenantFormResetKey } from "@/lib/form-reset-key";
import type { Tenant } from "@/lib/tenant-types";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

export async function BookingAdminSection({ tenant }: { tenant: Tenant }) {
  const settings = getBookingSettings(tenant.sitePlan);
  const entries = await listBookingEntries(tenant.id);

  return (
    <div className="space-y-8">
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

      <SectionCard
        title="접수된 예약"
        description="방문자가 공개 예약 페이지에서 신청한 내역입니다."
      >
        <ul className="divide-y divide-border">
          {entries.map((entry) => {
            const when = new Date(entry.slotStart);
            return (
              <li
                key={entry.id}
                className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0"
              >
                <div>
                  <p className="font-medium">{entry.guestName}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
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
                  <p className="mt-1 text-xs text-muted-foreground">
                    접수: {new Date(entry.createdAt).toLocaleString("ko-KR")}
                  </p>
                </div>
                <form action={cancelBookingEntryAction}>
                  <input type="hidden" name="tenantId" value={tenant.id} />
                  <input type="hidden" name="entryId" value={entry.id} />
                  <Tooltip content="이 예약을 취소하고 해당 시간 자리를 다시 엽니다.">
                    <Button type="submit" variant="ghost" size="sm" className="text-destructive">
                      취소
                    </Button>
                  </Tooltip>
                </form>
              </li>
            );
          })}
          {entries.length === 0 && (
            <li className="py-4 text-sm text-muted-foreground">
              접수된 예약이 없습니다.
            </li>
          )}
        </ul>
      </SectionCard>
    </div>
  );
}
