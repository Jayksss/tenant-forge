import { NextResponse } from "next/server";
import { getTenantById } from "@/lib/tenant-store";
import type { Tenant } from "@/lib/tenant-types";

/** API·서버 액션용 — tenantId로 테넌트 존재 확인 */
export async function requireTenantById(
  tenantId: string,
): Promise<Tenant | NextResponse> {
  const tenant = await getTenantById(tenantId);
  if (!tenant) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return tenant;
}
