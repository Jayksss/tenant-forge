"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { BookingScheduleSettings, BookingSlotAvailability } from "@/lib/booking-settings";
import { formatDateYmd, isDateBlocked } from "@/lib/booking-settings";
import { isKoreanPublicHoliday, publicHolidayLabel } from "@/lib/korean-holidays";
import type { Tenant } from "@/lib/tenant-types";
import {
  fetchBookingSlotsAction,
  submitBookingAction,
} from "@/app/t/[tenantSlug]/booking/actions";
import { cn } from "@/lib/utils";

type Props = {
  tenant: Tenant;
  settings: BookingScheduleSettings;
};

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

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
  past: boolean;
  blocked: boolean;
  disabled: boolean;
  selected: boolean;
  isToday: boolean;
}): string {
  const { date, past, blocked, disabled, selected, isToday } = opts;
  const ymd = formatDateYmd(date);
  const isHoliday = isKoreanPublicHoliday(ymd);
  const isSaturday = date.getDay() === 6;

  if (selected) {
    return "border-emerald-500 bg-emerald-600 font-semibold text-white shadow-sm";
  }

  if (disabled) {
    return cn(
      "cursor-not-allowed",
      isHoliday &&
        "bg-red-50/60 text-red-300 line-through dark:bg-red-950/25 dark:text-red-800",
      !isHoliday &&
        isSaturday &&
        "bg-blue-50/40 text-blue-300 dark:bg-blue-950/20 dark:text-blue-800",
      !isHoliday &&
        !isSaturday &&
        "text-zinc-300 dark:text-zinc-600",
      blocked && !past && !isHoliday && "line-through",
    );
  }

  return cn(
    "border font-medium",
    isHoliday &&
      "border-red-200 bg-red-50 text-red-700 hover:border-red-300 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/35 dark:text-red-300 dark:hover:border-red-800 dark:hover:bg-red-950/50",
    !isHoliday &&
      isSaturday &&
      "border-blue-200 bg-blue-50 text-blue-700 hover:border-blue-300 hover:bg-blue-100 dark:border-blue-900/50 dark:bg-blue-950/35 dark:text-blue-300 dark:hover:border-blue-800 dark:hover:bg-blue-950/50",
    !isHoliday &&
      !isSaturday &&
      "border-zinc-200 text-zinc-800 hover:border-emerald-400 hover:bg-emerald-50 dark:border-zinc-700 dark:text-zinc-200 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/40",
    isToday && "ring-2 ring-emerald-400/70 ring-offset-1 dark:ring-offset-zinc-900",
  );
}

export function BookingPublic({ tenant, settings }: Props) {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [slots, setSlots] = useState<BookingSlotAvailability[]>([]);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingSlots, startLoadSlots] = useTransition();
  const [submitting, startSubmit] = useTransition();

  const monthLabel = `${viewYear}년 ${viewMonth + 1}월`;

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
    (date: Date) => {
      setError(null);
      setMessage(null);
      setSelectedTime(null);
      const ymd = formatDateYmd(date);
      startLoadSlots(async () => {
        const result = await fetchBookingSlotsAction(tenant.slug, ymd);
        if (!result.ok) {
          setError(result.error);
          setSlots([]);
          return;
        }
        setSlots(result.slots);
      });
    },
    [tenant.slug],
  );

  const selectDate = (date: Date) => {
    if (isCalendarDayDisabled(date, settings)) return;
    setSelectedDate(date);
    loadSlots(date);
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
      loadSlots(selectedDate);
    });
  };

  const selectedDateLabel = selectedDate
    ? selectedDate.toLocaleDateString("ko-KR", {
        year: "numeric",
        month: "long",
        day: "numeric",
        weekday: "short",
      })
    : null;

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
          날짜를 고른 뒤 가능한 시간을 선택해 주세요. 영업시간{" "}
          <span className="font-medium text-zinc-800 dark:text-zinc-200">
            {settings.openTime} ~ {settings.closeTime}
          </span>
          , {settings.slotIntervalMinutes}분 간격 · 시간당 최대{" "}
          {settings.maxTeamsPerSlot}팀
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <section className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{monthLabel}</h2>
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

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold">
            {WEEKDAYS.map((d, idx) => (
              <div
                key={d}
                className={cn(
                  "py-2",
                  idx === 0 && "text-red-600 dark:text-red-400",
                  idx === 6 && "text-blue-600 dark:text-blue-400",
                  idx !== 0 && idx !== 6 && "text-zinc-500 dark:text-zinc-400",
                )}
              >
                {d}
              </div>
            ))}
          </div>

          <div className="mt-1 flex flex-wrap gap-3 text-[10px] text-zinc-500 dark:text-zinc-400">
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-red-500" />
              공휴일
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="size-2 rounded-full bg-blue-500" />
              토요일
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((date, i) => {
              if (!date) {
                return <div key={`empty-${i}`} className="aspect-square" />;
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
                    "aspect-square rounded-lg text-sm transition",
                    calendarDayClasses({
                      date,
                      past,
                      blocked,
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
        </section>

        <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900/40">
          {!selectedDate ? (
            <p className="py-12 text-center text-sm text-zinc-500">
              달력에서 예약할 날짜를 선택하세요.
            </p>
          ) : (
            <>
              <div>
                <h2 className="text-sm font-semibold">{selectedDateLabel}</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  지난 시간·마감·예약 불가 시간은 선택할 수 없습니다.
                </p>
              </div>

              {loadingSlots ? (
                <p className="text-sm text-zinc-500">시간 목록 불러오는 중…</p>
              ) : slots.length === 0 ? (
                <p className="text-sm text-zinc-500">
                  이 날짜에 예약 가능한 시간이 없습니다.
                </p>
              ) : slots.every((s) => !isSlotSelectable(s)) ? (
                <p className="text-sm text-zinc-500">
                  {isDateBlocked(formatDateYmd(selectedDate), settings)
                    ? "이 날짜는 예약을 받지 않습니다."
                    : "선택 가능한 시간이 없습니다. (지난 시간·마감·예약 불가)"}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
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
                        "min-w-[4.5rem] rounded-lg border px-3 py-2 text-sm font-medium transition",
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
                          예약 불가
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

              {selectedTime ? (
                <form onSubmit={handleSubmit} className="space-y-3 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                  <p className="text-sm font-medium">
                    선택: {selectedDateLabel} {selectedTime}
                  </p>
                  <label className="block space-y-1 text-sm">
                    <span className="font-medium">이름</span>
                    <input
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
                      placeholder="홍길동"
                    />
                  </label>
                  <label className="block space-y-1 text-sm">
                    <span className="font-medium">연락처 (선택)</span>
                    <input
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      className="w-full rounded-lg border border-zinc-300 px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
                      placeholder="010-0000-0000"
                    />
                  </label>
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
            </>
          )}
        </section>
      </div>
    </div>
  );
}
