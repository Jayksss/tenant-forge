/** 서버 액션 저장 후 defaultValue 폼을 최신 데이터로 다시 그리기 위한 key */
export function tenantFormResetKey(tenant: { updatedAt: string }): string {
  return tenant.updatedAt;
}
