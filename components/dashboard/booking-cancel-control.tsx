"use client";

import { useRef } from "react";
import { cancelBookingEntryAction } from "@/app/dashboard/tenants/[tenantId]/booking/actions";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

type Props = {
  tenantId: string;
  entryId: string;
  guestName: string;
  slotLabel: string;
};

export function BookingCancelControl({
  tenantId,
  entryId,
  guestName,
  slotLabel,
}: Props) {
  const formRef = useRef<HTMLFormElement>(null);

  const handleClick = () => {
    const ok = window.confirm(
      `${guestName}님의 예약을 취소할까요?\n\n${slotLabel}\n\n취소하면 해당 시간 예약 자리가 다시 열립니다.`,
    );
    if (ok) formRef.current?.requestSubmit();
  };

  return (
    <form ref={formRef} action={cancelBookingEntryAction}>
      <input type="hidden" name="tenantId" value={tenantId} />
      <input type="hidden" name="entryId" value={entryId} />
      <Tooltip content="이 예약을 취소하고 해당 시간 자리를 다시 엽니다.">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive"
          onClick={handleClick}
        >
          취소
        </Button>
      </Tooltip>
    </form>
  );
}
