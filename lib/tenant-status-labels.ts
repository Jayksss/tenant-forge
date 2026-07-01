import type { TenantStatus } from "@/lib/tenant-types";

export function tenantStatusLabel(status: TenantStatus): string {
  return status === "published" ? "공개 중" : "준비 중";
}

export function tenantStatusHint(status: TenantStatus): string {
  return status === "published"
    ? "일반 방문자도 사이트를 볼 수 있습니다."
    : "아직 공개되지 않았습니다. 공개 설정에서 공개로 전환하세요.";
}
