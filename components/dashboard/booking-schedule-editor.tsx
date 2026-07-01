"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { saveBookingScheduleAction } from "@/app/dashboard/tenants/[tenantId]/booking/actions";
import {
  generateTimeSlotStarts,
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

  const previewSettings = useMemo(
    (): BookingScheduleSettings => ({
      openTime,
      closeTime,
      slotIntervalMinutes,
      maxTeamsPerSlot,
      blockedRanges: blockedRanges.filter((r) => r.start && r.end),
      blockedSlotTimes,
      blockPublicHolidays,
      blockedDates,
    }),
    [
      openTime,
      closeTime,
      slotIntervalMinutes,
      maxTeamsPerSlot,
      blockedRanges,
      blockedSlotTimes,
      blockPublicHolidays,
      blockedDates,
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
    <form onSubmit={handleSubmit} className="mt-6 space-y-8">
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
        <label className="block space-y-1">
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

        <label className="block space-y-1">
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

        <label className="block space-y-1">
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

        <label className="block space-y-1">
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

      <section className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-700">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold">예약 막기 구간</h3>
            <p className="text-xs text-zinc-500">
              매일 적용됩니다. 최대 {MAX_BLOCKED_RANGES}개 (종료 시각 미포함)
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
            const blockedByRange = isTimeBlockedBySettings(time, {
              ...previewSettings,
              blockedSlotTimes: [],
            });
            const toggled = blockedSlotTimes.includes(time);
            const blocked = toggled || blockedByRange;
            return (
              <button
                key={time}
                type="button"
                disabled={blockedByRange}
                onClick={() => !blockedByRange && toggleBlockedSlot(time)}
                className={cn(
                  "min-w-[3.5rem] rounded-md border px-2 py-1 font-mono text-xs transition",
                  blockedByRange &&
                    "cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800",
                  toggled &&
                    !blockedByRange &&
                    "border-red-500 bg-red-600 text-white",
                  !blocked &&
                    "border-zinc-200 hover:border-emerald-400 dark:border-zinc-700",
                )}
                title={
                  blockedByRange
                    ? "구간 설정으로 이미 막힌 시간"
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

      <section className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-700">
        <h3 className="text-sm font-semibold">날짜별 예약 막기</h3>
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="blockPublicHolidays"
            checked={blockPublicHolidays}
            onChange={(e) => setBlockPublicHolidays(e.target.checked)}
            className="size-4 rounded border-zinc-300"
          />
          공휴일 예약 막기 (신정·설·추석·대체공휴일 등)
        </label>
        <div className="flex flex-wrap items-end gap-2">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-zinc-500">특정 날짜 추가</span>
            <input
              type="date"
              value={newBlockedDate}
              onChange={(e) => setNewBlockedDate(e.target.value)}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <button
            type="button"
            onClick={addBlockedDate}
            disabled={
              !newBlockedDate || blockedDates.length >= MAX_BLOCKED_DATES
            }
            className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium disabled:opacity-40 dark:border-zinc-600"
          >
            날짜 추가
          </button>
        </div>
        {blockedDates.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {blockedDates.map((d) => (
              <li key={d}>
                <button
                  type="button"
                  onClick={() =>
                    setBlockedDates((prev) => prev.filter((x) => x !== d))
                  }
                  className="rounded-full border border-red-200 bg-red-50 px-3 py-1 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200"
                  title="클릭하여 제거"
                >
                  {d} ×
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-zinc-500">막을 특정 날짜가 없습니다.</p>
        )}
      </section>

      {(message || error) && (
        <p
          className={cn(
            "rounded-lg border px-3 py-2 text-sm",
            message &&
              "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200",
            error &&
              "border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200",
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
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {pending ? "저장 중…" : "일정 설정 저장"}
        </button>
      </Tooltip>
    </form>
  );
}
