"use server";

import { revalidatePath } from "next/cache";
import {
  createBookingEntry,
  getSlotAvailabilityForDate,
  getStoreBusinessHours,
  type BookingSlotAvailability,
} from "@/lib/booking";
import { isDateBlocked, isPastDateYmd } from "@/lib/booking-settings";
import { getTenantBySlug } from "@/lib/tenant-store";

export async function fetchBookingSlotsAction(
  tenantSlug: string,
  dateYmd: string,
): Promise<{ ok: true; slots: BookingSlotAvailability[] } | { ok: false; error: string }> {
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.modules.booking) {
    return { ok: false, error: "예약 기능이 꺼져 있습니다." };
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateYmd)) {
    return { ok: false, error: "날짜 형식이 올바르지 않습니다." };
  }

  if (isPastDateYmd(dateYmd)) {
    return { ok: false, error: "지난 날짜는 선택할 수 없습니다." };
  }

  const settings = getStoreBusinessHours(tenant);

  if (isDateBlocked(dateYmd, settings)) {
    return { ok: false, error: "예약을 받지 않는 날짜입니다." };
  }

  const slots = await getSlotAvailabilityForDate(tenant.id, settings, dateYmd);
  return { ok: true, slots };
}

export async function submitBookingAction(formData: FormData): Promise<{
  ok: boolean;
  error?: string;
}> {
  const tenantSlug = String(formData.get("tenantSlug") ?? "");
  const dateYmd = String(formData.get("dateYmd") ?? "");
  const time = String(formData.get("time") ?? "");
  const guestName = String(formData.get("guestName") ?? "");
  const guestPhone = String(formData.get("guestPhone") ?? "");

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.modules.booking) {
    return { ok: false, error: "예약 기능이 꺼져 있습니다." };
  }

  const settings = getStoreBusinessHours(tenant);
  const result = await createBookingEntry({
    tenantId: tenant.id,
    dateYmd,
    time,
    guestName,
    guestPhone,
    teamCount: 1,
    settings,
  });

  if (!result.ok) return result;

  revalidatePath(`/t/${tenantSlug}/booking`);
  return { ok: true };
}
