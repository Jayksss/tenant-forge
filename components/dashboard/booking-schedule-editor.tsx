"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Minus, Trash2 } from "lucide-react";
import { saveBookingScheduleAction } from "@/app/dashboard/tenants/[tenantId]/booking/actions";
import {
  generateTimeSlotStarts,
  isBreakTimeBlocked,
  isTimeBlockedBySettings,
  MAX_BLOCKED_RANGES,
  MAX_BLOCKED_DATES,
  SLOT_INTERVAL_OPTIONS,
  type BlockedTimeRange,
  type BookingScheduleSettings,
} from "@/lib/booking-settings";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Props = {
  tenantId: string;
  initialSettings: BookingScheduleSettings;
};

const EMPTY_RANGE: BlockedTimeRange = { start: "", end: "" };

export function BookingScheduleEditor({ tenantId, initialSettings }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openTime, setOpenTime] = useState(initialSettings.openTime);
  const [closeTime, setCloseTime] = useState(initialSettings.closeTime);
  const [slotIntervalMinutes, setSlotIntervalMinutes] = useState(
    initialSettings.slotIntervalMinutes,
  );
  const [maxTeamsPerSlot, setMaxTeamsPerSlot] = useState(
    initialSettings.maxTeamsPerSlot,
  );
  const [breakTimeEnabled, setBreakTimeEnabled] = useState(
    initialSettings.breakTimeEnabled,
  );
  const [breakTimeStart, setBreakTimeStart] = useState(
    initialSettings.breakTimeStart,
  );
  const [breakTimeEnd, setBreakTimeEnd] = useState(initialSettings.breakTimeEnd);
  const [blockedRanges, setBlockedRanges] = useState<BlockedTimeRange[]>(() => {
    const rows = [...initialSettings.blockedRanges];
    while (rows.length < 1) rows.push({ ...EMPTY_RANGE });
    return rows.slice(0, MAX_BLOCKED_RANGES);
  });
  const [blockedSlotTimes, setBlockedSlotTimes] = useState<string[]>(
    initialSettings.blockedSlotTimes,
  );
  const [blockPublicHolidays, setBlockPublicHolidays] = useState(
    initialSettings.blockPublicHolidays,
  );
  const [blockedDates, setBlockedDates] = useState<string[]>(
    initialSettings.blockedDates,
  );
  const [newBlockedDate, setNewBlockedDate] = useState("");
  const [ownerNotifyEnabled, setOwnerNotifyEnabled] = useState(
    initialSettings.ownerNotifyEnabled,
  );
  const [ownerNotifyPhone, setOwnerNotifyPhone] = useState(
    initialSettings.ownerNotifyPhone ?? "",
  );

  const previewSettings = useMemo(
    (): BookingScheduleSettings => ({
      openTime,
      closeTime,
      slotIntervalMinutes,
      maxTeamsPerSlot,
      breakTimeEnabled,
      breakTimeStart,
      breakTimeEnd,
      blockedRanges: blockedRanges.filter((r) => r.start && r.end),
      blockedSlotTimes,
      blockPublicHolidays,
      blockedDates,
      ownerNotifyEnabled,
      ownerNotifyPhone: ownerNotifyPhone.trim() || null,
    }),
    [
      openTime,
      closeTime,
      slotIntervalMinutes,
      maxTeamsPerSlot,
      breakTimeEnabled,
      breakTimeStart,
      breakTimeEnd,
      blockedRanges,
      blockedSlotTimes,
      blockPublicHolidays,
      blockedDates,
      ownerNotifyEnabled,
      ownerNotifyPhone,
    ],
  );

  const previewSlots = useMemo(
    () => generateTimeSlotStarts(previewSettings),
    [previewSettings],
  );

  const toggleBlockedSlot = (time: string) => {
    setBlockedSlotTimes((prev) =>
      prev.includes(time) ? prev.filter((t) => t !== time) : [...prev, time],
    );
  };

  const addRange = () => {
    if (blockedRanges.length >= MAX_BLOCKED_RANGES) return;
    setBlockedRanges((prev) => [...prev, { ...EMPTY_RANGE }]);
  };

  const removeRange = (index: number) => {
    setBlockedRanges((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length ? next : [{ ...EMPTY_RANGE }];
    });
  };

  const addBlockedDate = () => {
    const d = newBlockedDate.trim();
    if (!d || blockedDates.includes(d)) return;
    if (blockedDates.length >= MAX_BLOCKED_DATES) return;
    setBlockedDates((prev) => [...prev, d].sort());
    setNewBlockedDate("");
  };

  const removeBlockedDate = (date: string) => {
    setBlockedDates((prev) => prev.filter((d) => d !== date));
  };

  const formatBlockedDateLabel = (ymd: string): string => {
    const [y, m, d] = ymd.split("-").map(Number);
    if (!y || !m || !d) return ymd;
    return new Date(y, m - 1, d).toLocaleDateString("ko-KR", {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "short",
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await saveBookingScheduleAction(formData);
      if (result.ok) {
        router.refresh();
        setMessage("일정 설정이 저장되었습니다.");
      } else {
        setError(result.error ?? "저장에 실패했습니다.");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <input type="hidden" name="tenantId" value={tenantId} />
      <input
        type="hidden"
        name="blockedSlotTimesJson"
        value={JSON.stringify(blockedSlotTimes)}
      />
      <input
        type="hidden"
        name="blockedDatesJson"
        value={JSON.stringify(blockedDates)}
      />
      <input
        type="hidden"
        name="blockedRangesJson"
        value={JSON.stringify(
          blockedRanges.filter((r) => r.start && r.end),
        )}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-2">
          <span className="text-sm font-medium">영업 시작 (24시간)</span>
          <input
            name="openTime"
            type="time"
            required
            value={openTime}
            onChange={(e) => setOpenTime(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium">영업 종료 (24시간)</span>
          <input
            name="closeTime"
            type="time"
            required
            value={closeTime}
            onChange={(e) => setCloseTime(e.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium">시간 간격</span>
          <select
            name="slotIntervalMinutes"
            value={slotIntervalMinutes}
            onChange={(e) => setSlotIntervalMinutes(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          >
            {SLOT_INTERVAL_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {m}분
              </option>
            ))}
          </select>
          <span className="text-xs text-zinc-500">10분 단위, 최대 120분</span>
        </label>

        <label className="block space-y-2">
          <span className="text-sm font-medium">시간당 최대 팀 수</span>
          <input
            name="maxTeamsPerSlot"
            type="number"
            min={1}
            max={99}
            required
            value={maxTeamsPerSlot}
            onChange={(e) => setMaxTeamsPerSlot(Number(e.target.value))}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
      </div>

      <section className="space-y-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-700">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">브레이크타임</h3>
            <p className="mt-1 text-xs text-zinc-500">
              매일 같은 시간대에 예약을 받지 않습니다. (점심·저녁 준비 시간 등)
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="breakTimeEnabled"
              checked={breakTimeEnabled}
              onChange={(e) => setBreakTimeEnabled(e.target.checked)}
              className="size-4 rounded border-zinc-300"
            />
            <span className="font-medium">ON</span>
          </label>
        </div>

        {breakTimeEnabled ? (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-4 py-3 dark:border-amber-900/40 dark:bg-amber-950/20">
            <input
              type="time"
              name="breakTimeStart"
              value={breakTimeStart}
              onChange={(e) => setBreakTimeStart(e.target.value)}
              className="rounded-lg border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              aria-label="브레이크타임 시작"
            />
            <span className="text-sm text-zinc-500">~</span>
            <input
              type="time"
              name="breakTimeEnd"
              value={breakTimeEnd}
              onChange={(e) => setBreakTimeEnd(e.target.value)}
              className="rounded-lg border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              aria-label="브레이크타임 종료"
            />
            <span className="text-xs text-amber-800 dark:text-amber-300">
              이 구간은 예약 불가
            </span>
          </div>
        ) : (
          <>
            <input type="hidden" name="breakTimeStart" value={breakTimeStart} />
            <input type="hidden" name="breakTimeEnd" value={breakTimeEnd} />
          </>
        )}
      </section>

      <section className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-700">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">추가 예약 불가 시간</h3>
            <p className="text-xs text-zinc-500">
              브레이크타임 외에 예약 불가로 설정할 시간대를 추가합니다. 최대 {MAX_BLOCKED_RANGES}구간
              (종료 시각 미포함)
            </p>
          </div>
          <button
            type="button"
            onClick={addRange}
            disabled={blockedRanges.length >= MAX_BLOCKED_RANGES}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs font-medium disabled:opacity-40 dark:border-zinc-600"
          >
            <Plus className="size-3.5" />
            구간 추가
          </button>
        </div>
        <ul className="space-y-2">
          {blockedRanges.map((range, i) => (
            <li key={i} className="flex flex-wrap items-center gap-2">
              <input
                type="time"
                value={range.start}
                onChange={(e) =>
                  setBlockedRanges((prev) =>
                    prev.map((r, j) =>
                      j === i ? { ...r, start: e.target.value } : r,
                    ),
                  )
                }
                className="rounded-lg border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <span className="text-sm text-zinc-500">~</span>
              <input
                type="time"
                value={range.end}
                onChange={(e) =>
                  setBlockedRanges((prev) =>
                    prev.map((r, j) =>
                      j === i ? { ...r, end: e.target.value } : r,
                    ),
                  )
                }
                className="rounded-lg border border-zinc-300 px-2 py-1.5 text-sm dark:border-zinc-700 dark:bg-zinc-950"
              />
              <button
                type="button"
                onClick={() => removeRange(i)}
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                aria-label="구간 삭제"
              >
                <Trash2 className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-700">
        <div>
          <h3 className="text-sm font-semibold">시간대 빠른 막기</h3>
          <p className="text-xs text-zinc-500">
            버튼을 클릭하면 해당 시간이 예약 불가로 설정됩니다. (빨간색 = 막힘)
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {previewSlots.map((time) => {
            const blockedByBreak = isBreakTimeBlocked(time, previewSettings);
            const blockedByRange = isTimeBlockedBySettings(time, {
              ...previewSettings,
              blockedSlotTimes: [],
              breakTimeEnabled: false,
            });
            const blockedBySchedule = blockedByBreak || blockedByRange;
            const toggled = blockedSlotTimes.includes(time);
            const blocked = toggled || blockedBySchedule;
            return (
              <button
                key={time}
                type="button"
                disabled={blockedBySchedule}
                onClick={() => !blockedBySchedule && toggleBlockedSlot(time)}
                className={cn(
                  "min-w-[3.5rem] rounded-md border px-2 py-1 font-mono text-xs transition",
                  blockedBySchedule &&
                    "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800",
                  toggled &&
                    !blockedBySchedule &&
                    "border-red-500 bg-red-600 text-white",
                  !blocked &&
                    "border-zinc-200 hover:border-emerald-400 dark:border-zinc-700",
                )}
                title={
                  blockedByBreak
                    ? "브레이크타임으로 막힌 시간"
                    : blockedByRange
                      ? "막기 구간으로 이미 막힌 시간"
                      : toggled
                        ? "클릭하면 예약 허용"
                        : "클릭하면 예약 막기"
                }
              >
                {time}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-700">
        <div>
          <h3 className="text-sm font-semibold">날짜별 예약 막기</h3>
          <p className="mt-1 text-xs text-zinc-500">
            공휴일 또는 특정 날짜를 예약 불가로 설정합니다.
          </p>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-zinc-100 bg-zinc-50/80 px-3 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900/40">
          <input
            type="checkbox"
            name="blockPublicHolidays"
            checked={blockPublicHolidays}
            onChange={(e) => setBlockPublicHolidays(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 rounded border-zinc-300"
          />
          <span>
            공휴일 예약 막기
            <span className="mt-0.5 block text-xs text-zinc-500">
              신정·설·추석·대체공휴일 등
            </span>
          </span>
        </label>

        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium">특정 날짜</p>
            <p className="mt-0.5 text-xs text-zinc-500">
              최대 {MAX_BLOCKED_DATES}개 · + 로 추가, − 로 제거
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              value={newBlockedDate}
              onChange={(e) => setNewBlockedDate(e.target.value)}
              aria-label="막을 날짜 선택"
              className="min-w-0 flex-1 rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
            <Tooltip content="선택한 날짜를 목록에 추가">
              <button
                type="button"
                onClick={addBlockedDate}
                disabled={
                  !newBlockedDate ||
                  blockedDates.includes(newBlockedDate) ||
                  blockedDates.length >= MAX_BLOCKED_DATES
                }
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-zinc-300 text-zinc-700 hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-600 dark:text-zinc-200 dark:hover:bg-zinc-800"
                aria-label="날짜 추가"
              >
                <Plus className="size-4" />
              </button>
            </Tooltip>
          </div>

          <ul className="divide-y divide-zinc-200 overflow-hidden rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-700">
            {blockedDates.length === 0 ? (
              <li className="px-4 py-5 text-center text-sm text-zinc-500">
                막을 특정 날짜가 없습니다.
              </li>
            ) : (
              blockedDates.map((d) => (
                <li
                  key={d}
                  className="flex items-center justify-between gap-3 bg-white px-4 py-2.5 dark:bg-zinc-950/40"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{formatBlockedDateLabel(d)}</p>
                    <p className="text-xs text-zinc-500">{d}</p>
                  </div>
                  <Tooltip content="이 날짜 막기 해제">
                    <button
                      type="button"
                      onClick={() => removeBlockedDate(d)}
                      className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-950/30"
                      aria-label={`${d} 제거`}
                    >
                      <Minus className="size-4" />
                    </button>
                  </Tooltip>
                </li>
              ))
            )}
          </ul>
        </div>
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-muted/10 p-4">
        <div>
          <p className="text-sm font-medium">사업주 카카오 알림</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            예약 접수·취소 시 아래 번호로 알림톡을 보냅니다. Solapi 연동 및 템플릿
            심사가 필요합니다.
          </p>
        </div>
        <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-zinc-100 bg-zinc-50/80 px-3 py-3 text-sm dark:border-zinc-800 dark:bg-zinc-900/40">
          <input
            type="checkbox"
            name="ownerNotifyEnabled"
            checked={ownerNotifyEnabled}
            onChange={(e) => setOwnerNotifyEnabled(e.target.checked)}
            className="mt-0.5 size-4 shrink-0 rounded border-zinc-300"
          />
          <span>
            예약 알림 받기
            <span className="mt-0.5 block text-xs text-zinc-500">
              개발 환경에서는 서버 콘솔에 메시지가 출력됩니다.
            </span>
          </span>
        </label>
        <div className="space-y-1.5">
          <label htmlFor="ownerNotifyPhone" className="text-sm font-medium">
            수신 연락처
          </label>
          <input
            id="ownerNotifyPhone"
            name="ownerNotifyPhone"
            type="tel"
            value={ownerNotifyPhone}
            onChange={(e) => setOwnerNotifyPhone(e.target.value)}
            placeholder="01012345678"
            autoComplete="tel"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
          />
        </div>
      </section>

      {(message || error) && (
        <p
          className={cn(
            "rounded-lg border px-3 py-2 text-sm",
            message &&
              "border-success/30 bg-success-muted text-foreground",
            error &&
              "border-destructive/30 bg-destructive-muted text-destructive",
          )}
        >
          {message ?? error}
        </p>
      )}

      <Tooltip
        content="영업시간·막기 구간·공휴일·날짜 설정을 저장합니다."
        className="block"
      >
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {pending ? "저장 중…" : "일정 설정 저장"}
        </button>
      </Tooltip>
    </form>
  );
}
