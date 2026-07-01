/** 한국 공휴일 (고정 + 연도별 임시/대체/설·추석) */
const FIXED_MD = new Set([
  "01-01",
  "03-01",
  "05-05",
  "06-06",
  "08-15",
  "10-03",
  "10-09",
  "12-25",
]);

/** 연도별 음력·대체공휴일 (YYYY-MM-DD) */
const BY_YEAR: Record<number, readonly string[]> = {
  2025: [
    "2025-01-28",
    "2025-01-29",
    "2025-01-30",
    "2025-03-03",
    "2025-05-06",
    "2025-10-05",
    "2025-10-06",
    "2025-10-07",
    "2025-10-08",
  ],
  2026: [
    "2026-02-16",
    "2026-02-17",
    "2026-02-18",
    "2026-03-02",
    "2026-05-25",
    "2026-09-24",
    "2026-09-25",
    "2026-09-26",
    "2026-10-05",
  ],
  2027: [
    "2027-02-06",
    "2027-02-07",
    "2027-02-08",
    "2027-03-01",
    "2027-05-05",
    "2027-09-14",
    "2027-09-15",
    "2027-09-16",
    "2027-10-04",
  ],
};

export function isKoreanPublicHoliday(dateYmd: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateYmd)) return false;
  const [, mm, dd] = dateYmd.split("-");
  if (FIXED_MD.has(`${mm}-${dd}`)) return true;
  const year = Number(dateYmd.slice(0, 4));
  return BY_YEAR[year]?.includes(dateYmd) ?? false;
}

export function publicHolidayLabel(dateYmd: string): string | null {
  if (!isKoreanPublicHoliday(dateYmd)) return null;
  const [, mm, dd] = dateYmd.split("-");
  const key = `${mm}-${dd}`;
  const labels: Record<string, string> = {
    "01-01": "신정",
    "03-01": "삼일절",
    "05-05": "어린이날",
    "06-06": "현충일",
    "08-15": "광복절",
    "10-03": "개천절",
    "10-09": "한글날",
    "12-25": "크리스마스",
  };
  return labels[key] ?? "공휴일";
}
