import { parseTime24 } from "@/lib/booking-settings";
import { isValidLookupPhone } from "@/lib/phone";
import { isValidTenantSlug, sanitizeText } from "@/lib/validation/sanitize";

export type BookingSubmitInput = {
  tenantSlug: string;
  dateYmd: string;
  time: string;
  guestName: string;
  guestPhone: string;
};

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function validateBookingSubmitInput(
  raw: Partial<BookingSubmitInput>,
): ValidationResult<BookingSubmitInput> {
  const tenantSlug = sanitizeText(String(raw.tenantSlug ?? ""), 64);
  if (!isValidTenantSlug(tenantSlug)) {
    return { ok: false, error: "잘못된 사이트입니다." };
  }

  const dateYmd = sanitizeText(String(raw.dateYmd ?? ""), 10);
  if (!DATE_RE.test(dateYmd)) {
    return { ok: false, error: "날짜 형식이 올바르지 않습니다." };
  }

  const time = sanitizeText(String(raw.time ?? ""), 5);
  if (!parseTime24(time)) {
    return { ok: false, error: "시간 형식이 올바르지 않습니다." };
  }

  const guestName = sanitizeText(String(raw.guestName ?? ""), 100);
  if (!guestName) {
    return { ok: false, error: "이름을 입력해 주세요." };
  }

  const guestPhone = sanitizeText(String(raw.guestPhone ?? ""), 30);

  return {
    ok: true,
    value: { tenantSlug, dateYmd, time, guestName, guestPhone },
  };
}

export function validateBookingLookupPhone(
  phone: string,
): ValidationResult<string> {
  const guestPhone = sanitizeText(phone, 30);
  if (!isValidLookupPhone(guestPhone)) {
    return { ok: false, error: "연락처를 올바르게 입력해 주세요." };
  }
  return { ok: true, value: guestPhone };
}

export function validateBookingDateQuery(dateYmd: string): ValidationResult<string> {
  const d = sanitizeText(dateYmd, 10);
  if (!DATE_RE.test(d)) {
    return { ok: false, error: "날짜 형식이 올바르지 않습니다." };
  }
  return { ok: true, value: d };
}
