"use server";

import { revalidatePath } from "next/cache";
import {
  allowsGuestBooking,
  allowsMemberBooking,
  canBookOnPortal,
  canLookupGuestBookings,
  getAccessSettings,
} from "@/lib/access-settings";
import {
  createBookingEntry,
  getSlotAvailabilityForDate,
  getStoreBusinessHours,
  listBookingsByMemberEmail,
  lookupGuestBookingsByPhone,
  type BookingEntryRecord,
  type BookingSlotAvailability,
} from "@/lib/booking";
import { isDateBlocked, isPastDateYmd } from "@/lib/booking-settings";
import {
  guardPublicMutation,
  guardPublicRead,
} from "@/lib/security/public-guard";
import { PUBLIC_RATE_LIMITS } from "@/lib/security/rate-limit";
import {
  validateBookingDateQuery,
  validateBookingLookupPhone,
  validateBookingSubmitInput,
} from "@/lib/validation/booking-public";
import { getTenantMemberSession } from "@/lib/tenant-member-session";
import { getTenantBySlug } from "@/lib/tenant-store";
import { notifyBookingOwner } from "@/lib/notifications/booking-owner";

export async function fetchBookingSlotsAction(
  tenantSlug: string,
  dateYmd: string,
): Promise<{ ok: true; slots: BookingSlotAvailability[] } | { ok: false; error: string }> {
  const dateCheck = validateBookingDateQuery(dateYmd);
  if (!dateCheck.ok) return dateCheck;

  const guard = await guardPublicRead({
    scope: "booking:slots",
    tenantSlug,
    rateLimit: PUBLIC_RATE_LIMITS.bookingSlots,
  });
  if (!guard.ok) return { ok: false, error: guard.error };

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.modules.booking) {
    return { ok: false, error: "예약 기능이 꺼져 있습니다." };
  }

  const access = getAccessSettings(tenant);
  const session = await getTenantMemberSession(tenantSlug);
  if (!canBookOnPortal(access, session)) {
    return { ok: false, error: "예약하려면 로그인이 필요합니다." };
  }

  if (isPastDateYmd(dateCheck.value)) {
    return { ok: false, error: "지난 날짜는 선택할 수 없습니다." };
  }

  const settings = getStoreBusinessHours(tenant);

  if (isDateBlocked(dateCheck.value, settings)) {
    return { ok: false, error: "예약을 받지 않는 날짜입니다." };
  }

  const slots = await getSlotAvailabilityForDate(
    tenant.id,
    settings,
    dateCheck.value,
  );
  return { ok: true, slots };
}

export async function submitBookingAction(formData: FormData): Promise<{
  ok: boolean;
  error?: string;
}> {
  const parsed = validateBookingSubmitInput({
    tenantSlug: String(formData.get("tenantSlug") ?? ""),
    dateYmd: String(formData.get("dateYmd") ?? ""),
    time: String(formData.get("time") ?? ""),
    guestName: String(formData.get("guestName") ?? ""),
    guestPhone: String(formData.get("guestPhone") ?? ""),
  });
  if (!parsed.ok) return parsed;

  const guard = await guardPublicMutation({
    scope: "booking:submit",
    tenantSlug: parsed.value.tenantSlug,
    formData,
    rateLimit: PUBLIC_RATE_LIMITS.bookingSubmit,
  });
  if (!guard.ok) return { ok: false, error: guard.error };

  const { tenantSlug, dateYmd, time, guestName, guestPhone } = parsed.value;

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.modules.booking) {
    return { ok: false, error: "예약 기능이 꺼져 있습니다." };
  }

  const access = getAccessSettings(tenant);
  const session = await getTenantMemberSession(tenantSlug);
  const guestAllowed = allowsGuestBooking(access);
  const memberAllowed = allowsMemberBooking(access) && session != null;

  if (!guestAllowed && !memberAllowed) {
    return { ok: false, error: "예약하려면 로그인이 필요합니다." };
  }
  if (access.booking === "members" && !session) {
    return { ok: false, error: "회원 로그인 후 예약할 수 있습니다." };
  }

  const settings = getStoreBusinessHours(tenant);
  const result = await createBookingEntry({
    tenantId: tenant.id,
    dateYmd,
    time,
    guestName: guestName || session?.email || "",
    guestPhone,
    memberEmail: session?.email,
    teamCount: 1,
    settings,
    requireGuestPhone: guestAllowed && access.booking !== "members",
  });

  if (!result.ok) return result;

  await notifyBookingOwner(tenant, "created", result.entry);

  revalidatePath(`/t/${tenantSlug}/booking`);
  return { ok: true };
}

export async function lookupGuestBookingsAction(formData: FormData): Promise<{
  ok: boolean;
  error?: string;
  entries?: BookingEntryRecord[];
  demo?: boolean;
}> {
  const tenantSlug = String(formData.get("tenantSlug") ?? "");
  const guestPhoneRaw = String(formData.get("guestPhone") ?? "");

  const guard = await guardPublicMutation({
    scope: "booking:lookup",
    tenantSlug,
    formData,
    rateLimit: PUBLIC_RATE_LIMITS.bookingLookup,
  });
  if (!guard.ok) return { ok: false, error: guard.error };

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.modules.booking) {
    return { ok: false, error: "예약 기능이 꺼져 있습니다." };
  }

  const access = getAccessSettings(tenant);
  if (!canLookupGuestBookings(access)) {
    return { ok: false, error: "비회원 예약 확인을 사용하지 않습니다." };
  }

  const phoneTrim = guestPhoneRaw.trim();
  if (!phoneTrim) {
    if (process.env.NODE_ENV === "production") {
      return { ok: false, error: "연락처를 입력해 주세요." };
    }
    const { listBookingEntries } = await import("@/lib/booking");
    const entries = await listBookingEntries(tenant.id, 10);
    return { ok: true, entries, demo: true };
  }

  const phoneCheck = validateBookingLookupPhone(phoneTrim);
  if (!phoneCheck.ok) return phoneCheck;

  const entries = await lookupGuestBookingsByPhone(
    tenant.id,
    phoneCheck.value,
  );
  if (entries.length === 0) {
    return { ok: false, error: "일치하는 예약 내역이 없습니다." };
  }

  return { ok: true, entries };
}

export async function fetchMemberBookingsAction(
  tenantSlug: string,
): Promise<{ ok: true; entries: BookingEntryRecord[] } | { ok: false; error: string }> {
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.modules.booking) {
    return { ok: false, error: "예약 기능이 꺼져 있습니다." };
  }

  const access = getAccessSettings(tenant);
  if (!allowsMemberBooking(access)) {
    return { ok: false, error: "회원 예약 확인을 사용하지 않습니다." };
  }

  const session = await getTenantMemberSession(tenantSlug);
  if (!session) {
    return { ok: false, error: "로그인이 필요합니다." };
  }

  const entries = await listBookingsByMemberEmail(tenant.id, session.email);
  return { ok: true, entries };
}
