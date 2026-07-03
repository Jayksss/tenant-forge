/** 제어문자·널 바이트 제거 후 trim */
export function sanitizeText(
  raw: string,
  maxLen: number,
): string {
  return raw
    .replace(/\0/g, "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function isValidTenantSlug(slug: string): boolean {
  return /^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$|^[a-z0-9]$/.test(slug);
}
