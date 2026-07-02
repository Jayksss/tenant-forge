/** 연락처 비교용 — 숫자만 남김 */
export function normalizePhone(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function phonesMatch(a: string, b: string): boolean {
  const na = normalizePhone(a);
  const nb = normalizePhone(b);
  return na.length >= 4 && na === nb;
}

export function isValidLookupPhone(raw: string): boolean {
  return normalizePhone(raw).length >= 4;
}
