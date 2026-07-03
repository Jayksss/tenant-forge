import { prisma } from "./db";
import { formatDbId } from "./db-id";
import type { DbTx } from "./prisma-types";
import {
  activeTenantWhere,
  tenantChildWhere,
  toChildDbId,
  toTenantDbId,
} from "./tenant-scope";
import { isValidLookupPhone, normalizePhone, phonesMatch } from "./phone";
import {
  buildSlotAvailability,
  formatDateYmd,
  formatTime24,
  generateTimeSlotStarts,
  isDateBlocked,
  isPastDateYmd,
  isPastSlotTime,
  isTimeBlockedBySettings,
  slotStartToDate,
  type BookingScheduleSettings,
  type BookingSlotAvailability,
} from "./booking-settings";

export type { BookingScheduleSettings, BookingSlotAvailability } from "./booking-settings";
export {
  DEFAULT_BOOKING_SETTINGS,
  formatDateYmd,
  formatTime24,
  generateTimeSlotStarts,
  getBookingSettings,
  getStoreBusinessHours,
  isPastDateYmd,
  isPastSlotTime,
  isDateBlocked,
  isTimeBlockedBySettings,
  normalizeBookingSettings,
  parseTime24,
} from "./booking-settings";

export type BookingEntryRecord = {
  id: string;
  tenantId: string;
  slotStart: string;
  guestName: string;
  guestPhone: string | null;
  memberEmail: string | null;
  teamCount: number;
  createdAt: string;
};

function mapEntry(row: {
  id: bigint;
  tenantId: bigint;
  slotStart: Date;
  guestName: string;
  guestPhone: string | null;
  memberEmail?: string | null;
  teamCount: number;
  createdAt: Date;
}): BookingEntryRecord {
  return {
    id: formatDbId(row.id),
    tenantId: formatDbId(row.tenantId),
    slotStart: row.slotStart.toISOString(),
    guestName: row.guestName,
    guestPhone: row.guestPhone,
    memberEmail: row.memberEmail ?? null,
    teamCount: row.teamCount,
    createdAt: row.createdAt.toISOString(),
  };
}

class BookingCapacityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BookingCapacityError";
  }
}

async function sumBookedTeamsForSlotLocked(
  tx: DbTx,
  tenantId: bigint,
  slotStart: Date,
): Promise<number> {
  const rows = await tx.$queryRaw<Array<{ total: bigint | number | null }>>`
    SELECT COALESCE(SUM(team_count), 0) AS total
    FROM booking_entry
    WHERE tenant_id = ${tenantId}
      AND slot_start = ${slotStart}
      AND use_yn = 'Y'
    FOR UPDATE
  `;
  return Number(rows[0]?.total ?? 0);
}

export async function countBookedTeamsBySlot(
  tenantId: string,
  dateYmd: string,
): Promise<Map<string, number>> {
  const tid = toTenantDbId(tenantId);
  if (tid == null) return new Map();

  const dayStart = slotStartToDate(dateYmd, "00:00");
  const dayEnd = slotStartToDate(dateYmd, "23:59");
  if (!dayStart || !dayEnd) return new Map();

  dayEnd.setHours(23, 59, 59, 999);

  const rows = await prisma.bookingEntry.findMany({
    where: {
      ...activeTenantWhere(tid),
      slotStart: { gte: dayStart, lte: dayEnd },
    },
    select: { slotStart: true, teamCount: true },
  });

  const map = new Map<string, number>();
  for (const row of rows) {
    const key = formatTime24(
      row.slotStart.getHours(),
      row.slotStart.getMinutes(),
    );
    map.set(key, (map.get(key) ?? 0) + row.teamCount);
  }
  return map;
}

export async function getSlotAvailabilityForDate(
  tenantId: string,
  settings: BookingScheduleSettings,
  dateYmd: string,
): Promise<BookingSlotAvailability[]> {
  const booked = await countBookedTeamsBySlot(tenantId, dateYmd);
  return buildSlotAvailability(settings, booked, dateYmd);
}

export async function listBookingEntries(
  tenantId: string,
  limit = 50,
): Promise<BookingEntryRecord[]> {
  const tid = toTenantDbId(tenantId);
  if (tid == null) return [];

  const rows = await prisma.bookingEntry.findMany({
    where: activeTenantWhere(tid),
    orderBy: { slotStart: "desc" },
    take: limit,
  });
  return rows.map(mapEntry);
}

export const ADMIN_BOOKING_PAGE_SIZE = 5;

export type BookingEntryListResult = {
  entries: BookingEntryRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export function parseBookingAdminPage(raw: string | undefined): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.floor(n);
}

export async function listBookingEntriesPaginated(
  tenantId: string,
  opts?: { page?: number; pageSize?: number; dateYmd?: string | null },
): Promise<BookingEntryListResult> {
  const tid = toTenantDbId(tenantId);
  const pageSize = Math.min(Math.max(1, opts?.pageSize ?? ADMIN_BOOKING_PAGE_SIZE), 50);
  if (tid == null) {
    return { entries: [], total: 0, page: 1, pageSize, totalPages: 0 };
  }

  const safePage = Math.max(1, Math.floor(opts?.page ?? 1) || 1);
  const dateYmd = opts?.dateYmd?.trim();

  let slotStartFilter: { gte: Date; lte: Date } | undefined;
  if (dateYmd && /^\d{4}-\d{2}-\d{2}$/.test(dateYmd)) {
    const dayStart = slotStartToDate(dateYmd, "00:00");
    const dayEnd = slotStartToDate(dateYmd, "23:59");
    if (dayStart && dayEnd) {
      dayEnd.setHours(23, 59, 59, 999);
      slotStartFilter = { gte: dayStart, lte: dayEnd };
    }
  }

  const where = {
    ...activeTenantWhere(tid),
    ...(slotStartFilter ? { slotStart: slotStartFilter } : {}),
  };

  const total = await prisma.bookingEntry.count({ where });
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
  const page = totalPages === 0 ? 1 : Math.min(safePage, totalPages);
  const skip = (page - 1) * pageSize;

  const rows = await prisma.bookingEntry.findMany({
    where,
    orderBy: { slotStart: "desc" },
    skip,
    take: pageSize,
  });

  return {
    entries: rows.map(mapEntry),
    total,
    page,
    pageSize,
    totalPages,
  };
}

/** 달력 표시용 — 해당 월 날짜별 예약 건수 */
export async function getBookingCountsByDateInMonth(
  tenantId: string,
  year: number,
  month: number,
): Promise<Record<string, number>> {
  const tid = toTenantDbId(tenantId);
  if (tid == null) return {};

  const monthStart = new Date(year, month, 1, 0, 0, 0, 0);
  const monthEnd = new Date(year, month + 1, 0, 23, 59, 59, 999);

  const rows = await prisma.bookingEntry.findMany({
    where: {
      ...activeTenantWhere(tid),
      slotStart: { gte: monthStart, lte: monthEnd },
    },
    select: { slotStart: true },
  });

  const counts: Record<string, number> = {};
  for (const row of rows) {
    const ymd = formatDateYmd(row.slotStart);
    counts[ymd] = (counts[ymd] ?? 0) + 1;
  }
  return counts;
}

export async function lookupGuestBookingsByPhone(
  tenantId: string,
  guestPhone: string,
  limit = 30,
): Promise<BookingEntryRecord[]> {
  const tid = toTenantDbId(tenantId);
  if (tid == null || !isValidLookupPhone(guestPhone)) return [];

  const digits = normalizePhone(guestPhone);
  const rows = await prisma.bookingEntry.findMany({
    where: {
      ...activeTenantWhere(tid),
      guestPhone: { not: null },
    },
    orderBy: { slotStart: "desc" },
    take: 200,
  });

  return rows
    .filter((row) => row.guestPhone && phonesMatch(row.guestPhone, digits))
    .slice(0, limit)
    .map(mapEntry);
}

export async function listBookingsByMemberEmail(
  tenantId: string,
  memberEmail: string,
  limit = 30,
): Promise<BookingEntryRecord[]> {
  const tid = toTenantDbId(tenantId);
  const email = memberEmail.trim().toLowerCase();
  if (tid == null || !email) return [];

  const rows = await prisma.bookingEntry.findMany({
    where: {
      ...activeTenantWhere(tid),
      memberEmail: email,
    },
    orderBy: { slotStart: "desc" },
    take: limit,
  });
  return rows.map(mapEntry);
}

export async function createBookingEntry(input: {
  tenantId: string;
  dateYmd: string;
  time: string;
  guestName: string;
  guestPhone?: string;
  memberEmail?: string;
  teamCount?: number;
  settings: BookingScheduleSettings;
  requireGuestPhone?: boolean;
}): Promise<{ ok: true; entry: BookingEntryRecord } | { ok: false; error: string }> {
  const tid = toTenantDbId(input.tenantId);
  if (tid == null) return { ok: false, error: "잘못된 사이트입니다." };

  const name = input.guestName.trim();
  if (!name) return { ok: false, error: "이름을 입력해 주세요." };

  const phoneRaw = input.guestPhone?.trim() ?? "";
  if (input.requireGuestPhone && !isValidLookupPhone(phoneRaw)) {
    return { ok: false, error: "예약 확인을 위해 연락처를 입력해 주세요." };
  }

  const slotStart = slotStartToDate(input.dateYmd, input.time);
  if (!slotStart) return { ok: false, error: "날짜·시간이 올바르지 않습니다." };

  if (isPastDateYmd(input.dateYmd)) {
    return { ok: false, error: "지난 날짜는 예약할 수 없습니다." };
  }

  if (isDateBlocked(input.dateYmd, input.settings)) {
    return { ok: false, error: "예약을 받지 않는 날짜입니다." };
  }

  const allowed = generateTimeSlotStarts(input.settings);
  if (!allowed.includes(input.time)) {
    return { ok: false, error: "선택할 수 없는 시간입니다." };
  }

  if (isPastSlotTime(input.dateYmd, input.time)) {
    return { ok: false, error: "지난 시간은 예약할 수 없습니다." };
  }

  if (isTimeBlockedBySettings(input.time, input.settings)) {
    return { ok: false, error: "예약이 막힌 시간입니다." };
  }

  const teamCount = Math.max(
    1,
    Math.min(input.teamCount ?? 1, input.settings.maxTeamsPerSlot),
  );

  try {
    const row = await prisma.$transaction(async (tx) => {
      const current = await sumBookedTeamsForSlotLocked(tx, tid, slotStart);
      if (current + teamCount > input.settings.maxTeamsPerSlot) {
        throw new BookingCapacityError("해당 시간은 마감되었습니다.");
      }

      return tx.bookingEntry.create({
        data: {
          tenantId: tid,
          slotStart,
          guestName: name.slice(0, 100),
          guestPhone: phoneRaw ? phoneRaw.slice(0, 30) : null,
          memberEmail: input.memberEmail?.trim().toLowerCase().slice(0, 255) || null,
          teamCount,
        },
      });
    });

    return { ok: true, entry: mapEntry(row) };
  } catch (err) {
    if (err instanceof BookingCapacityError) {
      return { ok: false, error: err.message };
    }
    throw err;
  }
}

export async function getBookingEntry(
  tenantId: string,
  entryId: string,
): Promise<BookingEntryRecord | null> {
  const tid = toTenantDbId(tenantId);
  const eid = toChildDbId(entryId);
  if (tid == null || eid == null) return null;

  const row = await prisma.bookingEntry.findFirst({
    where: { ...tenantChildWhere(tid, eid), useYn: "Y" },
  });
  return row ? mapEntry(row) : null;
}

export async function cancelBookingEntry(
  tenantId: string,
  entryId: string,
): Promise<boolean> {
  const tid = toTenantDbId(tenantId);
  const eid = toChildDbId(entryId);
  if (tid == null || eid == null) return false;

  const result = await prisma.bookingEntry.updateMany({
    where: tenantChildWhere(tid, eid),
    data: { useYn: "N" },
  });
  return result.count > 0;
}
