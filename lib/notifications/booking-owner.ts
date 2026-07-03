import { logAudit } from "@/lib/audit";
import type { BookingEntryRecord } from "@/lib/booking";
import {
  getBookingSettings,
  type BookingScheduleSettings,
} from "@/lib/booking-settings";
import { normalizePhone } from "@/lib/phone";
import type { Tenant } from "@/lib/tenant-types";
import { isSolapiKakaoConfigured, sendSolapiKakaoAlimtalk } from "./solapi";

export type BookingNotifyEvent = "created" | "cancelled";

function notifyMode(): "off" | "console" | "solapi" {
  const raw = process.env.KAKAO_NOTIFY_MODE?.trim().toLowerCase();
  if (raw === "off") return "off";
  if (raw === "solapi" && isSolapiKakaoConfigured()) return "solapi";
  return "console";
}

function logNotifySkipped(reason: string): void {
  if (process.env.NODE_ENV === "production") return;
  console.info("[kakao-notify:skip]", reason);
}

function ownerNotifyPhone(settings: BookingScheduleSettings): string | null {
  if (!settings.ownerNotifyEnabled) return null;
  const digits = normalizePhone(settings.ownerNotifyPhone ?? "");
  return digits.length >= 10 ? digits : null;
}

function formatSlotLabel(iso: string): string {
  return new Date(iso).toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function buildMessageText(
  tenant: Tenant,
  event: BookingNotifyEvent,
  entry: BookingEntryRecord,
): string {
  const slot = formatSlotLabel(entry.slotStart);
  const contact = entry.guestPhone ?? entry.memberEmail ?? "-";
  const label = event === "created" ? "신규 예약" : "예약 취소";
  return [
    `[${tenant.name}] ${label}`,
    `예약자: ${entry.guestName}`,
    `일시: ${slot}`,
    `연락처: ${contact}`,
    `예약번호: ${entry.id}`,
  ].join("\n");
}

/** Solapi 템플릿 변수 — 템플릿에 #{매장명} #{이벤트} #{예약자} #{예약일시} #{연락처} #{예약번호} 등록 필요 */
function buildTemplateVariables(
  tenant: Tenant,
  event: BookingNotifyEvent,
  entry: BookingEntryRecord,
): Record<string, string> {
  const slot = formatSlotLabel(entry.slotStart);
  const contact = entry.guestPhone ?? entry.memberEmail ?? "-";
  return {
    "#{매장명}": tenant.name,
    "#{이벤트}": event === "created" ? "신규 예약" : "예약 취소",
    "#{예약자}": entry.guestName,
    "#{예약일시}": slot,
    "#{연락처}": contact,
    "#{예약번호}": entry.id,
  };
}

function templateIdForEvent(event: BookingNotifyEvent): string | null {
  if (event === "created") {
    return process.env.SOLAPI_KAKAO_TEMPLATE_BOOKING_CREATED?.trim() || null;
  }
  return process.env.SOLAPI_KAKAO_TEMPLATE_BOOKING_CANCELLED?.trim() || null;
}

/**
 * 예약 접수·취소 시 사업주 카카오 알림 (실패해도 예약 처리는 유지).
 */
export async function notifyBookingOwner(
  tenant: Tenant,
  event: BookingNotifyEvent,
  entry: BookingEntryRecord,
): Promise<void> {
  const mode = notifyMode();
  if (mode === "off") {
    logNotifySkipped("KAKAO_NOTIFY_MODE=off");
    return;
  }

  const settings = getBookingSettings(tenant.sitePlan);
  const to = ownerNotifyPhone(settings);
  if (!to) {
    if (!settings.ownerNotifyEnabled) {
      logNotifySkipped(
        "사업주 알림이 꺼져 있습니다. 대시보드 예약 관리에서 켜고 저장하세요.",
      );
    } else {
      logNotifySkipped(
        "수신 연락처가 없거나 형식이 맞지 않습니다 (10자리 이상).",
      );
    }
    return;
  }

  const text = buildMessageText(tenant, event, entry);
  const detailBase = `${event}:${entry.id}→${to}`;

  if (mode === "console") {
    console.info("[kakao-notify:dev]", text);
    await logAudit(
      `booking.notify.${event}`,
      `${detailBase} (console)`,
      tenant.id,
    ).catch(() => {});
    return;
  }

  const templateId = templateIdForEvent(event);
  if (!templateId) {
    console.warn(
      `[kakao-notify] Missing template for ${event}; falling back to console`,
    );
    console.info("[kakao-notify:fallback]", text);
    await logAudit(
      `booking.notify.${event}`,
      `${detailBase} (no template)`,
      tenant.id,
    ).catch(() => {});
    return;
  }

  const result = await sendSolapiKakaoAlimtalk({
    to,
    templateId,
    text,
    variables: buildTemplateVariables(tenant, event, entry),
  });

  if (result.ok) {
    await logAudit(
      `booking.notify.${event}`,
      `${detailBase} sent${result.messageId ? ` id=${result.messageId}` : ""}`,
      tenant.id,
    ).catch(() => {});
    return;
  }

  console.error("[kakao-notify] send failed:", result.error);
  await logAudit(
    `booking.notify.${event}.failed`,
    `${detailBase} ${result.error}`,
    tenant.id,
  ).catch(() => {});
}
