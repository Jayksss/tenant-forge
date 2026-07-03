import { NextResponse } from "next/server";
import {
  getSlotAvailabilityForDate,
  getStoreBusinessHours,
} from "@/lib/booking";
import { isDateBlocked, isPastDateYmd } from "@/lib/booking-settings";
import { getClientIp } from "@/lib/security/client-ip";
import {
  checkRateLimit,
  PUBLIC_RATE_LIMITS,
  rateLimitKey,
} from "@/lib/security/rate-limit";
import { validateBookingDateQuery } from "@/lib/validation/booking-public";
import { getTenantBySlug } from "@/lib/tenant-store";

type RouteContext = { params: Promise<{ tenantSlug: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { tenantSlug } = await context.params;
  const dateYmd = new URL(request.url).searchParams.get("date") ?? "";

  const ip = await getClientIp();
  const rl = checkRateLimit(
    rateLimitKey("api:booking:slots", ip, tenantSlug),
    PUBLIC_RATE_LIMITS.bookingSlots,
  );
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "요청이 너무 많습니다.", retryAfterSec: rl.retryAfterSec },
      { status: 429 },
    );
  }

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.modules.booking) {
    return NextResponse.json(
      { ok: false, error: "예약 기능이 꺼져 있습니다." },
      { status: 404 },
    );
  }

  const dateCheck = validateBookingDateQuery(dateYmd);
  if (!dateCheck.ok) {
    return NextResponse.json(
      { ok: false, error: dateCheck.error },
      { status: 400 },
    );
  }

  if (isPastDateYmd(dateCheck.value)) {
    return NextResponse.json(
      { ok: false, error: "지난 날짜는 선택할 수 없습니다." },
      { status: 400 },
    );
  }

  const settings = getStoreBusinessHours(tenant);

  if (isDateBlocked(dateCheck.value, settings)) {
    return NextResponse.json(
      { ok: false, error: "예약을 받지 않는 날짜입니다." },
      { status: 400 },
    );
  }

  const slots = await getSlotAvailabilityForDate(
    tenant.id,
    settings,
    dateCheck.value,
  );
  return NextResponse.json({ ok: true, slots });
}
