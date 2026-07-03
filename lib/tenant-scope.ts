import { parseDbId } from "./db-id";

export type TenantDbId = bigint;

/** 앱 tenant id 문자열 → DB bigint (유효하지 않으면 null) */
export function toTenantDbId(tenantId: string): TenantDbId | null {
  return parseDbId(tenantId);
}

/** 하위 엔티티 id 문자열 → DB bigint */
export function toChildDbId(id: string): TenantDbId | null {
  return parseDbId(id);
}

/** tenant 하위 테이블 — 활성 행만 조회 */
export function activeTenantWhere(tenantId: TenantDbId) {
  return { tenantId, useYn: "Y" as const };
}

/**
 * tenant 하위 단건 — id + tenant_id 복합 조건 (IDOR 방지).
 * update/deleteMany 등 변경 쿼리에 사용.
 */
export function tenantChildWhere(tenantId: TenantDbId, childId: TenantDbId) {
  return { id: childId, tenantId };
}

/** tenant 하위 단건 조회 — 활성 행만 */
export function activeTenantChildWhere(
  tenantId: TenantDbId,
  childId: TenantDbId,
) {
  return { id: childId, tenantId, useYn: "Y" as const };
}

/** 조회 결과가 요청 tenant 소속인지 확인 */
export function belongsToTenant(
  row: { tenantId: TenantDbId } | null | undefined,
  tenantId: TenantDbId,
): row is { tenantId: TenantDbId } {
  return row != null && row.tenantId === tenantId;
}
