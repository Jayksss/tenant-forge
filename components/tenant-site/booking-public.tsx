"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { BookingScheduleSettings, BookingSlotAvailability } from "@/lib/booking-settings";
import { formatDateYmd, isDateBlocked } from "@/lib/booking-settings";
import { isKoreanPublicHoliday, publicHolidayLabel } from "@/lib/korean-holidays";
import type { SiteAccessSettings } from "@/lib/site-plan";
import {
  allowsGuestBooking,
  allowsMemberBooking,
  canBookOnPortal,
  canLookupGuestBookings,
} from "@/lib/access-settings";
import type { BookingEntryRecord } from "@/lib/booking";
import type { TenantMemberSession } from "@/lib/tenant-member-session";
import type { Tenant } from "@/lib/tenant-types";
import { submitBookingAction } from "@/app/t/[tenantSlug]/booking/actions";
import {
  BookingLookupPanel,
} from "@/components/tenant-site/booking-lookup";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type Props = {
  tenant: Tenant;
  settings: BookingScheduleSettings;
  access: SiteAccessSettings;
  memberSession: TenantMemberSession | null;
  memberBookings: BookingEntryRecord[];
  csrfToken: string;
};

type TabId = "book" | "lookup";

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];
const MONTH_OPTIONS = Array.from({ length: 12 }, (_, i) => i);

function buildYearOptions(baseYear: number): number[] {
  return Array.from({ length: 3 }, (_, i) => baseYear + i);
}

function startOfMonth(year: number, month: number): Date {
  return new Date(year, month, 1);
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isPastDate(date: Date): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime() < today.getTime();
}

function isSlotSelectable(slot: BookingSlotAvailability): boolean {
  return !slot.isPast && !slot.isFull && !slot.isBlocked;
}

function isCalendarDayDisabled(date: Date, settings: BookingScheduleSettings): boolean {
  return isPastDate(date) || isDateBlocked(formatDateYmd(date), settings);
}

function calendarDayClasses(opts: {
  date: Date;
  disabled: boolean;
  selected: boolean;
  isToday: boolean;
}): string {
  const { date, disabled, selected, isToday } = opts;
  const ymd = formatDateYmd(date);
  const isHoliday = isKoreanPublicHoliday(ymd);
  const isSunday = date.getDay() === 0;
  const isSaturday = date.getDay() === 6;

  if (selected) {
    return "border-emerald-500 bg-emerald-600 font-semibold text-white shadow-sm";
  }

  const cell = cn(
    "border font-medium transition",
    disabled
      ? "cursor-not-allowed border-zinc-200 bg-zinc-50 line-through dark:border-zinc-700 dark:bg-zinc-900/30"
      : "border-zinc-200 hover:border-emerald-400 hover:bg-emerald-50 dark:border-zinc-700 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/40",
    isToday && !disabled && "ring-2 ring-emerald-400/70 ring-offset-1 dark:ring-offset-zinc-900",
  );

  const font = disabled
    ? isHoliday || isSunday
      ? "text-red-400 dark:text-red-700"
      : isSaturday
        ? "text-blue-400 dark:text-blue-700"
        : "text-zinc-300 dark:text-zinc-600"
    : isHoliday || isSunday
      ? "text-red-600 dark:text-red-400"
      : isSaturday
        ? "text-blue-600 dark:text-blue-400"
        : "text-zinc-800 dark:text-zinc-200";

  return cn(cell, font);
}

function SlotLoading() {
  return (
    <div
      className="flex min-h-[4.5rem] items-center justify-center rounded-lg border border-dashed border-zinc-200 bg-zinc-50/60 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/30 dark:text-zinc-400"
      aria-live="polite"
      aria-busy="true"
    >
      시간을 불러오는 중…
    </div>
  );
}

export function BookingPublic({
  tenant,
  settings,
  access,
  memberSession,
  memberBookings,
  csrfToken,
}: Props) {
  const guestAllowed = allowsGuestBooking(access);
  const memberAllowed = allowsMemberBooking(access);
  const canBook = canBookOnPortal(access, memberSession);
  const showLookup = canLookupGuestBookings(access);
  const phoneRequired = guestAllowed && access.booking !== "members";

  const [tab, setTab] = useState<TabId>("book");
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [slots, setSlots] = useState<BookingSlotAvailability[]>([]);
  const [loadedDateYmd, setLoadedDateYmd] = useState<string | null>(null);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, startSubmit] = useTransition();
  const slotsAbortRef = useRef<AbortController | null>(null);

  const yearOptions = useMemo(() => buildYearOptions(today.getFullYear()), [today]);

  const calendarSelectClass =
    "h-8 rounded-lg border border-zinc-200 bg-white px-2 text-sm font-semibold text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100";

  const calendarCells = useMemo(() => {
    const first = startOfMonth(viewYear, viewMonth);
    const totalDays = daysInMonth(viewYear, viewMonth);
    const startPad = first.getDay();
    const cells: (Date | null)[] = [];

    for (let i = 0; i < startPad; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      cells.push(new Date(viewYear, viewMonth, d));
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const loadSlots = useCallback(
    async (date: Date) => {
      slotsAbortRef.current?.abort();
      const controller = new AbortController();
      slotsAbortRef.current = controller;

      const ymd = formatDateYmd(date);
      setLoadingSlots(true);
      setError(null);
      setSelectedTime(null);

      try {
        const res = await fetch(
          `/api/t/${encodeURIComponent(tenant.slug)}/booking/slots?date=${encodeURIComponent(ymd)}`,
          { signal: controller.signal, cache: "no-store" },
        );
        const result = (await res.json()) as
          | { ok: true; slots: BookingSlotAvailability[] }
          | { ok: false; error: string };

        if (controller.signal.aborted) return;

        if (!result.ok) {
          setError(result.error);
          setSlots([]);
          setLoadedDateYmd(null);
          return;
        }
        setSlots(result.slots);
        setLoadedDateYmd(ymd);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("시간 목록을 불러오지 못했습니다.");
        setSlots([]);
        setLoadedDateYmd(null);
      } finally {
        if (!controller.signal.aborted) {
          setLoadingSlots(false);
        }
      }
    },
    [tenant.slug],
  );

  useEffect(() => {
    return () => slotsAbortRef.current?.abort();
  }, []);

  const selectDate = useCallback(
    (date: Date) => {
      if (isCalendarDayDisabled(date, settings)) return;
      const ymd = formatDateYmd(date);
      if (
        selectedDate &&
        formatDateYmd(selectedDate) === ymd &&
        loadedDateYmd === ymd &&
        !loadingSlots
      ) {
        return;
      }
      if (!selectedDate || formatDateYmd(selectedDate) !== ymd) {
        setMessage(null);
      }
      setViewYear(date.getFullYear());
      setViewMonth(date.getMonth());
      setSelectedDate(date);
      void loadSlots(date);
    },
    [loadSlots, settings, selectedDate, loadedDateYmd, loadingSlots],
  );

  const goToMonth = (year: number, month: number) => {
    setViewYear(year);
    setViewMonth(month);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) return;

    const slot = slots.find((s) => s.time === selectedTime);
    if (!slot || !isSlotSelectable(slot)) {
      setError("선택할 수 없는 시간입니다.");
      setSelectedTime(null);
      return;
    }

    setError(null);
    setMessage(null);

    const fd = new FormData();
    fd.set("csrfToken", csrfToken);
    fd.set("tenantSlug", tenant.slug);
    fd.set("dateYmd", formatDateYmd(selectedDate));
    fd.set("time", selectedTime);
    fd.set("guestName", guestName);
    fd.set("guestPhone", guestPhone);

    startSubmit(async () => {
      const result = await submitBookingAction(fd);
      if (!result.ok) {
        setError(result.error ?? "예약에 실패했습니다.");
        return;
      }
      setMessage("예약이 접수되었습니다.");
      setGuestName("");
      setGuestPhone("");
      setSelectedTime(null);
      void loadSlots(selectedDate);
    });
  };

  const selectedDateYmd = selectedDate ? formatDateYmd(selectedDate) : null;

  const selectedDateLabel = selectedDate
    ? selectedDate.toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "short",
      })
    : null;

  const selectedHolidayLabel = selectedDateYmd
    ? publicHolidayLabel(selectedDateYmd)
    : null;

  const slotsReady =
    Boolean(selectedDateYmd) &&
    !loadingSlots &&
    loadedDateYmd === selectedDateYmd;

  const membersOnlyBlocked = access.booking === "members" && !memberSession;
  const showMemberLookup = memberAllowed && !!memberSession;
  const showGuestLookup = showLookup && !memberSession;
  const showLookupTab = showMemberLookup || showGuestLookup;
  const isLookupView = tab === "lookup" && showLookupTab;

  return (
    <div className="space-y-8">
      <div>
        <Link
          href={`/t/${tenant.slug}`}
          className="inline-flex text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← 홈으로
        </Link>
        <h1 className="mt-4 text-2xl font-semibold">예약</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          {canBook
            ? "날짜를 고른 뒤 가능한 시간을 선택해 주세요."
            : "예약하려면 회원 로그인이 필요합니다."}{" "}
          영업시간{" "}
          <span className="font-medium text-zinc-800 dark:text-zinc-200">
            {settings.openTime} ~ {settings.closeTime}
          </span>
          , {settings.slotIntervalMinutes}분 간격 · 시간당 최대{" "}
          {settings.maxTeamsPerSlot}팀
        </p>
      </div>

      {(showLookupTab || canBook) && !membersOnlyBlocked ? (
        <div className="flex gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-1 dark:border-zinc-800 dark:bg-zinc-900/50">
          {canBook ? (
            <button
              type="button"
              onClick={() => setTab("book")}
              className={cn(
                "flex-1 rounded-lg px-3 py-2 text-sm font-medium transition",
                tab === "book"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200",
              )}
            >
              예약하기
            </button>
          ) : null}
          {showLookupTab ? (
            <button
              type="button"
              onClick={() => setTab("lookup")}
              className={cn(
                "flex-1 rounded-lg px-3 py-2 text-sm font-medium transition",
                tab === "lookup"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200",
              )}
            >
              예약 확인
            </button>
          ) : null}
        </div>
      ) : null}

      {membersOnlyBlocked ? (
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            이 사이트는 회원만 예약할 수 있습니다.
          </p>
          <Link
            href={`/t/${tenant.slug}/members`}
            className="mt-4 inline-flex rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            로그인하기
          </Link>
        </section>
      ) : isLookupView ? (
        <section className="mx-auto w-full max-w-2xl rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 lg:max-w-3xl dark:border-zinc-800 dark:bg-zinc-900/40">
          <BookingLookupPanel
            tenant={tenant}
            memberSession={memberSession}
            memberBookings={memberBookings}
            guestLookup={showGuestLookup}
            csrfToken={csrfToken}
          />
        </section>
      ) : canBook && tab === "book" ? (
      <section className="mx-auto w-full max-w-2xl space-y-0 rounded-2xl border border-zinc-200 bg-white p-5 sm:p-6 lg:max-w-3xl dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <label htmlFor="booking-view-year" className="sr-only">
              연도
            </label>
            <select
              id="booking-view-year"
              value={viewYear}
              onChange={(e) => goToMonth(Number(e.target.value), viewMonth)}
              className={calendarSelectClass}
              aria-label="연도 선택"
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}년
                </option>
              ))}
            </select>
            <label htmlFor="booking-view-month" className="sr-only">
              월
            </label>
            <select
              id="booking-view-month"
              value={viewMonth}
              onChange={(e) => goToMonth(viewYear, Number(e.target.value))}
              className={calendarSelectClass}
              aria-label="월 선택"
            >
              {MONTH_OPTIONS.map((month) => (
                <option key={month} value={month}>
                  {month + 1}월
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={prevMonth}
              className="rounded-lg border border-zinc-200 p-1.5 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
              aria-label="이전 달"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={nextMonth}
              className="rounded-lg border border-zinc-200 p-1.5 hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
              aria-label="다음 달"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-0.5 text-center text-xs font-semibold">
          {WEEKDAYS.map((d, idx) => (
            <div
              key={d}
              className={cn(
                "py-1",
                idx === 0 && "text-red-600 dark:text-red-400",
                idx === 6 && "text-blue-600 dark:text-blue-400",
                idx !== 0 && idx !== 6 && "text-zinc-500 dark:text-zinc-400",
              )}
            >
              {d}
            </div>
          ))}
        </div>

        <div className="mt-1.5 flex flex-wrap gap-3 text-[10px] text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="size-2 shrink-0 rounded-full bg-red-600 dark:bg-red-400"
              aria-hidden
            />
            일요일 · 공휴일
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="size-2 shrink-0 rounded-full bg-blue-600 dark:bg-blue-400"
              aria-hidden
            />
            토요일
          </span>
        </div>

        <div className="mt-1.5 grid grid-cols-7 gap-0.5">
          {calendarCells.map((date, i) => {
            if (!date) {
              return <div key={`empty-${i}`} className="h-10" />;
            }
            const past = isPastDate(date);
            const ymd = formatDateYmd(date);
            const blocked = isDateBlocked(ymd, settings);
            const disabled = past || blocked;
            const selected = selectedDate && isSameDay(date, selectedDate);
            const isToday = isSameDay(date, today);
            const holidayLabel = publicHolidayLabel(ymd);
            return (
              <button
                key={ymd}
                type="button"
                disabled={disabled}
                onClick={() => selectDate(date)}
                className={cn(
                  "flex h-10 items-center justify-center rounded-md text-sm transition",
                  calendarDayClasses({
                    date,
                    disabled,
                    selected: Boolean(selected),
                    isToday,
                  }),
                )}
                title={
                  holidayLabel
                    ? `${holidayLabel}${blocked ? " · 예약 불가" : ""}`
                    : blocked
                      ? "예약 불가 날짜"
                      : undefined
                }
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>

        <div className="mt-6 border-t border-zinc-100 pt-6 dark:border-zinc-800">
          {!selectedDate ? (
            <p className="text-center text-sm text-zinc-500">
              예약할 날짜를 선택하세요.
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h2 className="text-sm font-semibold">{selectedDateLabel}</h2>
                  {selectedHolidayLabel ? (
                    <span className="text-sm font-medium text-red-600 dark:text-red-400">
                      {selectedHolidayLabel}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-zinc-500">
                  가능한 시간을 선택해 주세요. 지난 시간·마감·브레이크타임·예약 불가 시간은
                  선택할 수 없습니다.
                </p>
              </div>

              <div className="relative min-h-[4.5rem]">
                {loadingSlots || !slotsReady ? (
                  <SlotLoading />
                ) : slots.length === 0 ? (
                  <p className="text-sm text-zinc-500">
                    이 날짜에 예약 가능한 시간이 없습니다.
                  </p>
                ) : slots.every((s) => !isSlotSelectable(s)) ? (
                  <p className="text-sm text-zinc-500">
                    {selectedDateYmd && isDateBlocked(selectedDateYmd, settings)
                      ? "이 날짜는 예약을 받지 않습니다."
                      : "선택 가능한 시간이 없습니다. (지난 시간·마감·예약 불가)"}
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
                    {slots.map((slot) => {
                      const selectable = isSlotSelectable(slot);
                      return (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!selectable}
                          onClick={() => {
                            if (selectable) setSelectedTime(slot.time);
                          }}
                          className={cn(
                            "flex min-h-[4.5rem] w-full flex-col items-center justify-center rounded-lg border px-2 py-2 text-sm font-medium transition",
                            !selectable &&
                              "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-500",
                            selectable &&
                              selectedTime === slot.time &&
                              "border-emerald-500 bg-emerald-600 text-white",
                            selectable &&
                              selectedTime !== slot.time &&
                              "border-zinc-200 hover:border-emerald-400 hover:bg-emerald-50 dark:border-zinc-700 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/40",
                          )}
                        >
                          {slot.label}
                          {selectable && (
                            <span className="mt-0.5 block text-[10px] font-normal opacity-80">
                              {slot.remainingTeams}팀 가능
                            </span>
                          )}
                          {slot.isPast && (
                            <span className="mt-0.5 block text-[10px] font-normal">
                              지난 시간
                            </span>
                          )}
                          {slot.isBlocked && !slot.isPast && (
                            <span className="mt-0.5 block text-[10px] font-normal">
                              {slot.blockedLabel ?? "예약 불가"}
                            </span>
                          )}
                          {!slot.isPast && !slot.isBlocked && slot.isFull && (
                            <span className="mt-0.5 block text-[10px] font-normal">
                              마감
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {selectedTime && slotsReady ? (
                <form
                  onSubmit={handleSubmit}
                  className="space-y-4 border-t border-zinc-100 pt-4 dark:border-zinc-800"
                >
                  <p className="text-sm font-medium">
                    선택: {selectedDateLabel}
                    {selectedHolidayLabel ? (
                      <span className="ml-1.5 text-red-600 dark:text-red-400">
                        {selectedHolidayLabel}
                      </span>
                    ) : null}{" "}
                    {selectedTime}
                  </p>
                  <FormField label="이름" htmlFor="booking-guest-name" className="gap-3">
                    <Input
                      id="booking-guest-name"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="홍길동"
                    />
                  </FormField>
                  <FormField
                    label={phoneRequired ? "연락처 (예약 확인용)" : "연락처 (선택)"}
                    htmlFor="booking-guest-phone"
                    className="gap-3"
                  >
                    <Input
                      id="booking-guest-phone"
                      required={phoneRequired}
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="010-0000-0000"
                    />
                  </FormField>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-zinc-900 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
                  >
                    {submitting ? "접수 중…" : "예약하기"}
                  </button>
                </form>
              ) : null}

              {error ? (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
                  {error}
                </p>
              ) : null}
              {message ? (
                <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
                  {message}
                </p>
              ) : null}
            </div>
          )}
        </div>
      </section>
      ) : null}
    </div>
  );
}
