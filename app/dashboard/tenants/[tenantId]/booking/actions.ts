"use server";

import { revalidatePath } from "next/cache";
import { cancelBookingEntry, getBookingEntry } from "@/lib/booking";
import { notifyBookingOwner } from "@/lib/notifications/booking-owner";
import {
  MAX_BLOCKED_RANGES,
  normalizeBookingSettings,
  parseTime24,
  formatTime24,
  type BlockedTimeRange,
} from "@/lib/booking-settings";
import { getTenantById, updateSitePlan } from "@/lib/tenant-store";

function parseJsonField<T>(raw: FormDataEntryValue | null, fallback: T): T {
  if (typeof raw !== "string" || !raw.trim()) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function parseBlockedRangesFromForm(formData: FormData): BlockedTimeRange[] {
  const fromJson = parseJsonField<BlockedTimeRange[]>(
    formData.get("blockedRangesJson"),
    [],
  );
  if (fromJson.length > 0) return fromJson.slice(0, MAX_BLOCKED_RANGES);

  const ranges: BlockedTimeRange[] = [];
  for (let i = 0; i < MAX_BLOCKED_RANGES; i++) {
    const start = String(formData.get(`blockedRangeStart_${i}`) ?? "").trim();
    const end = String(formData.get(`blockedRangeEnd_${i}`) ?? "").trim();
    if (!start && !end) continue;
    ranges.push({ start, end });
  }
  return ranges;
}

export async function saveBookingScheduleAction(
  formData: FormData,
): Promise<{ ok: boolean; error?: string }> {
  const tenantId = String(formData.get("tenantId") ?? "");
  if (!tenantId) {
    return { ok: false, error: "사이트 정보를 찾을 수 없습니다." };
  }

  const tenant = await getTenantById(tenantId);
  if (!tenant?.modules.booking) {
    return { ok: false, error: "예약 기능이 꺼져 있습니다." };
  }

  const openTime = String(formData.get("openTime") ?? "10:00");
  const closeTime = String(formData.get("closeTime") ?? "22:00");
  const slotIntervalMinutes = Number(formData.get("slotIntervalMinutes") ?? 30);
  const maxTeamsPerSlot = Number(formData.get("maxTeamsPerSlot") ?? 2);

  const open = parseTime24(openTime);
  const close = parseTime24(closeTime);
  if (!open || !close) {
    return {
      ok: false,
      error: "영업 시작·종료 시간을 24시간 형식(HH:MM)으로 입력해 주세요.",
    };
  }

  const booking = normalizeBookingSettings({
    openTime: formatTime24(open.hours, open.minutes),
    closeTime: formatTime24(close.hours, close.minutes),
    slotIntervalMinutes,
    maxTeamsPerSlot,
    blockedRanges: parseBlockedRangesFromForm(formData),
    blockedSlotTimes: parseJsonField<string[]>(
      formData.get("blockedSlotTimesJson"),
      [],
    ),
    blockPublicHolidays: formData.get("blockPublicHolidays") === "on",
    blockedDates: parseJsonField<string[]>(
      formData.get("blockedDatesJson"),
      [],
    ),
    breakTimeEnabled: formData.get("breakTimeEnabled") === "on",
    breakTimeStart: String(formData.get("breakTimeStart") ?? "15:00"),
    breakTimeEnd: String(formData.get("breakTimeEnd") ?? "17:00"),
    ownerNotifyEnabled: formData.get("ownerNotifyEnabled") === "on",
    ownerNotifyPhone: String(formData.get("ownerNotifyPhone") ?? "").trim(),
  });

  const plan = {
    ...tenant.sitePlan,
    booking,
  };

  const updated = await updateSitePlan(tenantId, plan);
  if (!updated) {
    return { ok: false, error: "저장에 실패했습니다. 잠시 후 다시 시도해 주세요." };
  }

  revalidatePath(`/dashboard/tenants/${tenantId}`);
  revalidatePath(`/dashboard/tenants/${tenantId}/booking`);
  revalidatePath(`/t/${tenant.slug}/booking`);
  return { ok: true };
}

export async function cancelBookingEntryAction(
  formData: FormData,
): Promise<void> {
  const tenantId = String(formData.get("tenantId") ?? "");
  const entryId = String(formData.get("entryId") ?? "");
  if (!tenantId || !entryId) return;

  const tenant = await getTenantById(tenantId);
  if (!tenant?.modules.booking) return;

  const entry = await getBookingEntry(tenantId, entryId);
  const ok = await cancelBookingEntry(tenantId, entryId);
  if (ok && entry) {
    await notifyBookingOwner(tenant, "cancelled", entry);
  }

  revalidatePath(`/dashboard/tenants/${tenantId}/booking`);
  revalidatePath(`/t/${tenant.slug}/booking`);
}
