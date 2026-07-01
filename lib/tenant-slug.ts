export const SITE_PAGE_PATH_MIN = 2;
export const SITE_PAGE_PATH_MAX = 32;

export const SITE_PAGE_PATH_HINT =
  "2~32자, 영문 소문자·숫자·하이픈 (앞뒤 하이픈 불가)";

/** HTML pattern 금지 — Chrome 등이 /v 플래그로 검사해 [a-z0-9-] 클래스가 깨짐 */
export function isValidSitePagePath(path: string): boolean {
  if (path.length < SITE_PAGE_PATH_MIN || path.length > SITE_PAGE_PATH_MAX) {
    return false;
  }
  if (!/^[a-z0-9-]+$/.test(path)) return false;
  if (path.startsWith("-") || path.endsWith("-")) return false;
  return true;
}

export function sanitizeSitePagePath(raw: string): string | null {
  const s = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, SITE_PAGE_PATH_MAX);
  return isValidSitePagePath(s) ? s : null;
}

/** pattern 대신 minLength / maxLength / title 만 사용 */
export const sitePagePathInputProps = {
  minLength: SITE_PAGE_PATH_MIN,
  maxLength: SITE_PAGE_PATH_MAX,
  title: SITE_PAGE_PATH_HINT,
  autoComplete: "off" as const,
  spellCheck: false,
};

export function slugifyAscii(input: string): string {
  const s = input
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-+/g, "-")
    .slice(0, 48);
  return s;
}

export function normalizeManualSlug(slug: string): string | null {
  return sanitizeSitePagePath(slug);
}
