import type { SitePlan } from "./site-plan";
import type { Tenant } from "./tenant-types";
import { isKoreanPublicHoliday } from "./korean-holidays";

/** 매일 막을 시간 구간 (최대 5개) */
export type BlockedTimeRange = {
  start: string;
  end: string;
};

/** 예약 일정 설정 (관리 화면에서 저장 → 공개 예약 페이지에서 조회) */
export type BookingScheduleSettings = {
  openTime: string;
  closeTime: string;
  slotIntervalMinutes: number;
  maxTeamsPerSlot: number;
  /** 매일 적용되는 브레이크타임 (예: 15:00~17:00) */
  breakTimeEnabled: boolean;
  breakTimeStart: string;
  breakTimeEnd: string;
  /** 매일 적용되는 예약 불가 구간 */
  blockedRanges: BlockedTimeRange[];
  /** 개별 시간 버튼으로 막은 시간 (예: "12:30") */
  blockedSlotTimes: string[];
  /** 공휴일 전체 예약 불가 */
  blockPublicHolidays: boolean;
  /** 특정 날짜 예약 불가 (YYYY-MM-DD) */
  blockedDates: string[];
  /** 사업주 카카오 알림 (예약 접수·취소) */
  ownerNotifyEnabled: boolean;
  /** 사업주 수신 연락처 (알림톡/SMS) */
  ownerNotifyPhone: string | null;
};

export type BookingSlotAvailability = {
  time: string;
  label: string;
  bookedTeams: number;
  remainingTeams: number;
  isFull: boolean;
  isPast: boolean;
  isBlocked: boolean;
  /** 막힌 시간일 때 표시 문구 (예: 브레이크타임, 예약 불가) */
  blockedLabel?: string | null;
};

export const MAX_BLOCKED_RANGES = 5;
export const MAX_BLOCKED_DATES = 30;
export const SLOT_INTERVAL_OPTIONS = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120] as const;

export const DEFAULT_BOOKING_SETTINGS: BookingScheduleSettings = {
  openTime: "10:00",
  closeTime: "22:00",
  slotIntervalMinutes: 30,
  maxTeamsPerSlot: 2,
  breakTimeEnabled: true,
  breakTimeStart: "15:00",
  breakTimeEnd: "17:00",
  blockedRanges: [],
  blockedSlotTimes: [],
  blockPublicHolidays: false,
  blockedDates: [],
  ownerNotifyEnabled: false,
  ownerNotifyPhone: null,
};

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseTime24(value: string): { hours: number; minutes: number } | null {
  const m = value.trim().match(TIME_RE);
  if (!m) return null;
  return { hours: Number(m[1]), minutes: Number(m[2]) };
}

export function formatTime24(hours: number, minutes: number): string {
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export function minutesFromMidnight(hours: number, minutes: number): number {
  return hours * 60 + minutes;
}

export function timeToMinutes(time: string): number {
  const p = parseTime24(time);
  if (!p) return -1;
  return minutesFromMidnight(p.hours, p.minutes);
}

export function normalizeSlotInterval(raw: number): number {
  if (!Number.isFinite(raw)) return DEFAULT_BOOKING_SETTINGS.slotIntervalMinutes;
  const snapped = Math.round(raw / 10) * 10;
  return Math.min(120, Math.max(10, snapped));
}

function normalizeBlockedRanges(raw: unknown): BlockedTimeRange[] {
  if (!Array.isArray(raw)) return [];
  const out: BlockedTimeRange[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const start = parseTime24(String((item as BlockedTimeRange).start ?? ""));
    const end = parseTime24(String((item as BlockedTimeRange).end ?? ""));
    if (!start || !end) continue;
    const s = minutesFromMidnight(start.hours, start.minutes);
    const e = minutesFromMidnight(end.hours, end.minutes);
    if (s >= e) continue;
    out.push({
      start: formatTime24(start.hours, start.minutes),
      end: formatTime24(end.hours, end.minutes),
    });
    if (out.length >= MAX_BLOCKED_RANGES) break;
  }
  return out;
}

function normalizeBlockedSlotTimes(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const t of raw) {
    const p = parseTime24(String(t));
    if (!p) continue;
    const label = formatTime24(p.hours, p.minutes);
    if (!out.includes(label)) out.push(label);
  }
  return out.sort();
}

function normalizeBlockedDates(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  for (const d of raw) {
    const s = String(d).trim();
    if (!DATE_RE.test(s)) continue;
    if (!out.includes(s)) out.push(s);
    if (out.length >= MAX_BLOCKED_DATES) break;
  }
  return out.sort();
}

function normalizeOwnerNotifyPhone(raw: unknown): string | null {
  if (raw == null) return null;
  const digits = String(raw).replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return null;
  return digits;
}

function normalizeBreakTimeRange(
  enabled: unknown,
  startRaw: unknown,
  endRaw: unknown,
): Pick<BookingScheduleSettings, "breakTimeEnabled" | "breakTimeStart" | "breakTimeEnd"> {
  const defaults = DEFAULT_BOOKING_SETTINGS;
  const breakTimeEnabled = enabled !== false;
  const start = parseTime24(String(startRaw ?? defaults.breakTimeStart));
  const end = parseTime24(String(endRaw ?? defaults.breakTimeEnd));

  let breakTimeStart = defaults.breakTimeStart;
  let breakTimeEnd = defaults.breakTimeEnd;

  if (start) breakTimeStart = formatTime24(start.hours, start.minutes);
  if (end) breakTimeEnd = formatTime24(end.hours, end.minutes);

  const s = timeToMinutes(breakTimeStart);
  const e = timeToMinutes(breakTimeEnd);
  if (s >= 0 && e >= 0 && s >= e) {
    breakTimeStart = defaults.breakTimeStart;
    breakTimeEnd = defaults.breakTimeEnd;
  }

  return { breakTimeEnabled, breakTimeStart, breakTimeEnd };
}

export function isBreakTimeBlocked(
  time: string,
  settings: BookingScheduleSettings,
): boolean {
  if (!settings.breakTimeEnabled) return false;
  const t = timeToMinutes(time);
  const s = timeToMinutes(settings.breakTimeStart);
  const e = timeToMinutes(settings.breakTimeEnd);
  if (t < 0 || s < 0 || e < 0) return false;
  return t >= s && t < e;
}

/** 공개 예약 화면용 — 막힌 시간의 표시 문구 */
export function slotBlockedLabel(
  time: string,
  settings: BookingScheduleSettings,
): string | null {
  if (isBreakTimeBlocked(time, settings)) return "브레이크타임";
  if (settings.blockedSlotTimes.includes(time)) return "예약 불가";
  const t = timeToMinutes(time);
  if (t < 0) return "예약 불가";
  for (const range of settings.blockedRanges) {
    const s = timeToMinutes(range.start);
    const e = timeToMinutes(range.end);
    if (s >= 0 && e >= 0 && t >= s && t < e) return "예약 불가";
  }
  return null;
}

export function normalizeBookingSettings(
  raw: unknown,
): BookingScheduleSettings {
  const base: BookingScheduleSettings = {
    ...DEFAULT_BOOKING_SETTINGS,
    blockedRanges: [],
    blockedSlotTimes: [],
    blockedDates: [],
    breakTimeEnabled: true,
    breakTimeStart: DEFAULT_BOOKING_SETTINGS.breakTimeStart,
    breakTimeEnd: DEFAULT_BOOKING_SETTINGS.breakTimeEnd,
  };
  if (!raw || typeof raw !== "object") return base;

  const o = raw as Partial<BookingScheduleSettings>;
  const open = parseTime24(String(o.openTime ?? base.openTime));
  const close = parseTime24(String(o.closeTime ?? base.closeTime));
  if (open) base.openTime = formatTime24(open.hours, open.minutes);
  if (close) base.closeTime = formatTime24(close.hours, close.minutes);

  base.slotIntervalMinutes = normalizeSlotInterval(Number(o.slotIntervalMinutes));

  const maxTeams = Number(o.maxTeamsPerSlot);
  if (Number.isFinite(maxTeams) && maxTeams >= 1 && maxTeams <= 99) {
    base.maxTeamsPerSlot = Math.round(maxTeams);
  }

  base.blockedRanges = normalizeBlockedRanges(o.blockedRanges);
  base.blockedSlotTimes = normalizeBlockedSlotTimes(o.blockedSlotTimes);
  base.blockPublicHolidays = o.blockPublicHolidays === true;
  base.blockedDates = normalizeBlockedDates(o.blockedDates);

  const breakTime = normalizeBreakTimeRange(
    o.breakTimeEnabled,
    o.breakTimeStart,
    o.breakTimeEnd,
  );
  base.breakTimeEnabled = breakTime.breakTimeEnabled;
  base.breakTimeStart = breakTime.breakTimeStart;
  base.breakTimeEnd = breakTime.breakTimeEnd;

  base.ownerNotifyEnabled = o.ownerNotifyEnabled === true;
  base.ownerNotifyPhone = normalizeOwnerNotifyPhone(o.ownerNotifyPhone);

  const openMin = parseTime24(base.openTime);
  const closeMin = parseTime24(base.closeTime);
  if (
    openMin &&
    closeMin &&
    minutesFromMidnight(openMin.hours, openMin.minutes) >=
      minutesFromMidnight(closeMin.hours, closeMin.minutes)
  ) {
    base.closeTime = DEFAULT_BOOKING_SETTINGS.closeTime;
  }

  return base;
}

export function getBookingSettings(plan: SitePlan): BookingScheduleSettings {
  return normalizeBookingSettings(plan.booking);
}

export function getStoreBusinessHours(
  tenant: Tenant,
): BookingScheduleSettings {
  return getBookingSettings(tenant.sitePlan);
}

export function isDateBlocked(
  dateYmd: string,
  settings: BookingScheduleSettings,
): boolean {
  if (settings.blockedDates.includes(dateYmd)) return true;
  if (settings.blockPublicHolidays && isKoreanPublicHoliday(dateYmd)) {
    return true;
  }
  return false;
}

export function isTimeBlockedBySettings(
  time: string,
  settings: BookingScheduleSettings,
): boolean {
  if (settings.blockedSlotTimes.includes(time)) return true;
  if (isBreakTimeBlocked(time, settings)) return true;
  const t = timeToMinutes(time);
  if (t < 0) return true;
  for (const range of settings.blockedRanges) {
    const s = timeToMinutes(range.start);
    const e = timeToMinutes(range.end);
    if (s >= 0 && e >= 0 && t >= s && t < e) return true;
  }
  return false;
}

export function generateTimeSlotStarts(
  settings: BookingScheduleSettings,
): string[] {
  const open = parseTime24(settings.openTime);
  const close = parseTime24(settings.closeTime);
  if (!open || !close) return [];

  let cursor = minutesFromMidnight(open.hours, open.minutes);
  const end = minutesFromMidnight(close.hours, close.minutes);
  const interval = settings.slotIntervalMinutes;
  const slots: string[] = [];

  while (cursor + interval <= end) {
    const h = Math.floor(cursor / 60);
    const m = cursor % 60;
    slots.push(formatTime24(h, m));
    cursor += interval;
  }

  return slots;
}

export function slotStartToDate(dateYmd: string, time: string): Date | null {
  const [y, mo, d] = dateYmd.split("-").map(Number);
  const parsed = parseTime24(time);
  if (!y || !mo || !d || !parsed) return null;
  return new Date(y, mo - 1, d, parsed.hours, parsed.minutes, 0, 0);
}

export function formatDateYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isPastDateYmd(dateYmd: string, now = new Date()): boolean {
  const slotDay = slotStartToDate(dateYmd, "00:00");
  if (!slotDay) return true;
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  slotDay.setHours(0, 0, 0, 0);
  return slotDay.getTime() < today.getTime();
}

export function isPastSlotTime(
  dateYmd: string,
  time: string,
  now = new Date(),
): boolean {
  const slotStart = slotStartToDate(dateYmd, time);
  if (!slotStart) return true;
  return slotStart.getTime() <= now.getTime();
}

export function buildSlotAvailability(
  settings: BookingScheduleSettings,
  bookedByTime: Map<string, number>,
  dateYmd: string,
  now = new Date(),
): BookingSlotAvailability[] {
  if (isDateBlocked(dateYmd, settings)) {
    return generateTimeSlotStarts(settings).map((time) => ({
      time,
      label: time,
      bookedTeams: 0,
      remainingTeams: 0,
      isFull: false,
      isPast: isPastSlotTime(dateYmd, time, now),
      isBlocked: true,
      blockedLabel: "예약 불가",
    }));
  }

  return generateTimeSlotStarts(settings).map((time) => {
    const isPast = isPastSlotTime(dateYmd, time, now);
    const isBlocked = !isPast && isTimeBlockedBySettings(time, settings);
    const bookedTeams = bookedByTime.get(time) ?? 0;
    const remainingTeams = Math.max(0, settings.maxTeamsPerSlot - bookedTeams);
    const isFull = !isPast && !isBlocked && remainingTeams <= 0;
    return {
      time,
      label: time,
      bookedTeams,
      remainingTeams: isPast || isBlocked ? 0 : remainingTeams,
      isFull,
      isPast,
      isBlocked,
      blockedLabel: isBlocked ? slotBlockedLabel(time, settings) : null,
    };
  });
}
