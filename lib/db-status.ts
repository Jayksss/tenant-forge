import type { TenantStatus } from "./tenant-types";

export function appStatusToDb(status: TenantStatus): string {
  return status === "published" ? "PUBLISHED" : "DRAFT";
}

export function dbStatusToApp(statusCode: string): TenantStatus {
  return statusCode.toUpperCase() === "PUBLISHED" ? "published" : "draft";
}
