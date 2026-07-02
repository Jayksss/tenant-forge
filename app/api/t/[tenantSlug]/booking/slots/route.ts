import { NextResponse } from "next/server";
import {
  getSlotAvailabilityForDate,
  getStoreBusinessHours,
} from "@/lib/booking";
import { isDateBlocked, isPastDateYmd } from "@/lib/booking-settings";
import { getTenantBySlug } from "@/lib/tenant-store";

type RouteContext = { params: Promise<{ tenantSlug: string }> };

export async function GET(request: Request, context: RouteContext) {
  const { tenantSlug } = await context.params;
  const dateYmd = new URL(request.url).searchParams.get("date") ?? "";

  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant?.modules.booking) {
    return NextResponse.json(
      { ok: false, error: "예약 기능이 꺼져 있습니다." },
      { status: 404 },
    );
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateYmd)) {
    return NextResponse.json(
      { ok: false, error: "날짜 형식이 올바르지 않습니다." },
      { status: 400 },
    );
  }

  if (isPastDateYmd(dateYmd)) {
    return NextResponse.json(
      { ok: false, error: "지난 날짜는 선택할 수 없습니다." },
      { status: 400 },
    );
  }

  const settings = getStoreBusinessHours(tenant);

  if (isDateBlocked(dateYmd, settings)) {
    return NextResponse.json(
      { ok: false, error: "예약을 받지 않는 날짜입니다." },
      { status: 400 },
    );
  }

  const slots = await getSlotAvailabilityForDate(tenant.id, settings, dateYmd);
  return NextResponse.json({ ok: true, slots });
}
