"use client";

import { useState, useTransition } from "react";
import type { BookingEntryRecord } from "@/lib/booking";
import { formatTime24 } from "@/lib/booking-settings";
import { lookupGuestBookingsAction } from "@/app/t/[tenantSlug]/booking/actions";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { Tenant } from "@/lib/tenant-types";

function formatSlotLabel(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function BookingEntryList({ entries }: { entries: BookingEntryRecord[] }) {
  if (entries.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-zinc-300 px-4 py-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
        예약 내역이 없습니다.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/40">
      {entries.map((entry) => {
        const d = new Date(entry.slotStart);
        const time = formatTime24(d.getHours(), d.getMinutes());
        return (
          <li key={entry.id} className="px-4 py-3 sm:px-5">
            <p className="font-medium text-zinc-900 dark:text-zinc-100">
              {formatSlotLabel(entry.slotStart)}
            </p>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {entry.guestName}
              {entry.guestPhone ? ` · ${entry.guestPhone}` : ""}
              {entry.memberEmail ? ` · ${entry.memberEmail}` : ""}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              예약번호 {entry.id} · {time} · {entry.teamCount}팀
            </p>
          </li>
        );
      })}
    </ul>
  );
}

type MemberLookupProps = {
  email: string;
  entries: BookingEntryRecord[];
};

export function MemberBookingLookup({ email, entries }: MemberLookupProps) {
  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        <span className="font-medium text-zinc-800 dark:text-zinc-200">{email}</span>
        으로 접수한 예약입니다.
      </p>
      <BookingEntryList entries={entries} />
    </div>
  );
}

type GuestLookupProps = {
  tenant: Tenant;
  csrfToken: string;
};

export function GuestBookingLookup({ tenant, csrfToken }: GuestLookupProps) {
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [demo, setDemo] = useState(false);
  const [entries, setEntries] = useState<BookingEntryRecord[] | null>(null);
  const [pending, startLookup] = useTransition();

  const runLookup = () => {
    setError(null);
    setDemo(false);
    setEntries(null);

    const fd = new FormData();
    fd.set("csrfToken", csrfToken);
    fd.set("tenantSlug", tenant.slug);
    fd.set("guestPhone", phone);

    startLookup(async () => {
      const result = await lookupGuestBookingsAction(fd);
      if (!result.ok) {
        setError(result.error ?? "조회에 실패했습니다.");
        return;
      }
      setEntries(result.entries ?? []);
      setDemo(Boolean(result.demo));
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runLookup();
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        예약 시 입력한 연락처로 내역을 확인할 수 있습니다. 연락처 없이 조회하면
        데모로 최근 예약을 보여줍니다.
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <FormField
          label="연락처"
          htmlFor="booking-lookup-phone"
          className="min-w-0 flex-1 gap-2"
        >
          <Input
            id="booking-lookup-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="010-0000-0000 (선택)"
          />
        </FormField>
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {pending ? "조회 중…" : "예약 확인"}
        </button>
      </form>
      {demo ? (
        <p className="text-xs text-amber-700 dark:text-amber-400">
          데모: 연락처 없이 최근 예약 목록을 표시합니다.
        </p>
      ) : null}
      {error ? (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          {error}
        </p>
      ) : null}
      {entries ? <BookingEntryList entries={entries} /> : null}
    </div>
  );
}

function BookingLookupPanel({
  tenant,
  memberSession,
  memberBookings,
  guestLookup,
  csrfToken,
}: {
  tenant: Tenant;
  memberSession: { email: string } | null;
  memberBookings: BookingEntryRecord[];
  guestLookup: boolean;
  csrfToken: string;
}) {
  if (memberSession) {
    return (
      <MemberBookingLookup email={memberSession.email} entries={memberBookings} />
    );
  }
  if (guestLookup) {
    return <GuestBookingLookup tenant={tenant} csrfToken={csrfToken} />;
  }
  return null;
}

export { BookingLookupPanel };
