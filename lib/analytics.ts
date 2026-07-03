import { createHash } from "crypto";
import { prisma } from "./db";
import { toTenantDbId } from "./tenant-scope";

export const BROWSER_CODES = [
  "CHROME",
  "SAFARI",
  "FIREFOX",
  "EDGE",
  "OPERA",
  "OTHER",
] as const;

export const DEVICE_CODES = ["DESKTOP", "MOBILE", "TABLET"] as const;

export type BrowserCode = (typeof BROWSER_CODES)[number];
export type DeviceCode = (typeof DEVICE_CODES)[number];

export const BROWSER_LABELS: Record<BrowserCode, string> = {
  CHROME: "Chrome",
  SAFARI: "Safari",
  FIREFOX: "Firefox",
  EDGE: "Edge",
  OPERA: "Opera",
  OTHER: "기타",
};

export const DEVICE_LABELS: Record<DeviceCode, string> = {
  DESKTOP: "PC",
  MOBILE: "모바일",
  TABLET: "태블릿",
};

const BOT_PATTERN =
  /bot|crawler|spider|crawling|facebookexternalhit|slurp|bingpreview|HeadlessChrome/i;

export type ParsedUserAgent = {
  browserCode: BrowserCode;
  deviceCode: DeviceCode;
  osCode: string | null;
  isBot: boolean;
};

export function parseUserAgent(raw: string | null | undefined): ParsedUserAgent {
  const ua = (raw ?? "").slice(0, 500);
  const isBot = !ua || BOT_PATTERN.test(ua);

  let deviceCode: DeviceCode = "DESKTOP";
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) {
    deviceCode = "TABLET";
  } else if (/Mobile|Android|iPhone|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    deviceCode = "MOBILE";
  }

  let browserCode: BrowserCode = "OTHER";
  if (/Edg\//i.test(ua)) browserCode = "EDGE";
  else if (/OPR\/|Opera/i.test(ua)) browserCode = "OPERA";
  else if (/Firefox\//i.test(ua)) browserCode = "FIREFOX";
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browserCode = "CHROME";
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browserCode = "SAFARI";

  let osCode: string | null = null;
  if (/Windows NT/i.test(ua)) osCode = "WINDOWS";
  else if (/Mac OS X/i.test(ua) && deviceCode !== "MOBILE") osCode = "MACOS";
  else if (/Android/i.test(ua)) osCode = "ANDROID";
  else if (/iPhone|iPad|iPod/i.test(ua)) osCode = "IOS";
  else if (/Linux/i.test(ua)) osCode = "LINUX";

  return { browserCode, deviceCode, osCode, isBot };
}

export function hashIp(ip: string | null | undefined): string | null {
  const value = ip?.trim();
  if (!value) return null;
  const salt = process.env.ANALYTICS_IP_SALT ?? "tenant-forge-analytics";
  return createHash("sha256").update(`${salt}:${value}`).digest("hex");
}

export function normalizePagePath(path: string): string {
  const trimmed = path.trim();
  if (!trimmed || trimmed === "/") return "/";
  const withoutQuery = trimmed.split("?")[0] ?? trimmed;
  return withoutQuery.startsWith("/") ? withoutQuery.slice(0, 500) : `/${withoutQuery}`.slice(0, 500);
}

export function normalizeReferrerHost(referrer: string | null | undefined): string | null {
  if (!referrer?.trim()) return null;
  try {
    const host = new URL(referrer).hostname.toLowerCase();
    return host.slice(0, 253) || null;
  } catch {
    return null;
  }
}

export function normalizeSessionKey(key: string | null | undefined): string | null {
  const trimmed = key?.trim();
  if (!trimmed || trimmed.length > 64) return null;
  if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) return null;
  return trimmed;
}

export type RecordVisitInput = {
  tenantId: string;
  sessionKey: string;
  pagePath: string;
  referrer?: string | null;
  userAgent?: string | null;
  ip?: string | null;
};

export async function recordVisit(input: RecordVisitInput): Promise<boolean> {
  const tenantDbId = toTenantDbId(input.tenantId);
  const sessionKey = normalizeSessionKey(input.sessionKey);
  if (tenantDbId == null || !sessionKey) return false;

  const parsed = parseUserAgent(input.userAgent);
  if (parsed.isBot) return false;

  await prisma.tenantVisitLog.create({
    data: {
      tenantId: tenantDbId,
      sessionKey,
      pagePath: normalizePagePath(input.pagePath),
      referrerHost: normalizeReferrerHost(input.referrer),
      browserCode: parsed.browserCode,
      deviceCode: parsed.deviceCode,
      osCode: parsed.osCode,
      ipHash: hashIp(input.ip),
      userAgent: input.userAgent?.slice(0, 500) ?? null,
    },
  });

  return true;
}

export type AnalyticsBreakdownItem = {
  code: string;
  label: string;
  count: number;
  pct: number;
};

export type AnalyticsDailyPoint = {
  date: string;
  views: number;
  visitors: number;
};

export type TenantAnalyticsSummary = {
  periodDays: number;
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  todayVisitors: number;
  daily: AnalyticsDailyPoint[];
  browsers: AnalyticsBreakdownItem[];
  devices: AnalyticsBreakdownItem[];
};

function pct(count: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((count / total) * 1000) / 10;
}

function fillDailySeries(
  rows: { date: Date; views: bigint; visitors: bigint }[],
  periodDays: number,
): AnalyticsDailyPoint[] {
  const byDate = new Map<string, { views: number; visitors: number }>();
  for (const row of rows) {
    const key = row.date.toISOString().slice(0, 10);
    byDate.set(key, {
      views: Number(row.views),
      visitors: Number(row.visitors),
    });
  }

  const out: AnalyticsDailyPoint[] = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = periodDays - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const point = byDate.get(key);
    out.push({
      date: key,
      views: point?.views ?? 0,
      visitors: point?.visitors ?? 0,
    });
  }

  return out;
}

export async function getTenantAnalytics(
  tenantId: string,
  periodDays = 14,
): Promise<TenantAnalyticsSummary | null> {
  const tenantDbId = toTenantDbId(tenantId);
  if (tenantDbId == null) return null;

  const days = Math.min(Math.max(periodDays, 7), 90);
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [totals, todayTotals, dailyRows, browserRows, deviceRows] =
    await Promise.all([
      prisma.tenantVisitLog.aggregate({
        where: { tenantId: tenantDbId, useYn: "Y", createdAt: { gte: since } },
        _count: { _all: true },
      }),
      prisma.tenantVisitLog.aggregate({
        where: {
          tenantId: tenantDbId,
          useYn: "Y",
          createdAt: { gte: todayStart },
        },
        _count: { _all: true },
      }),
      prisma.$queryRaw<{ date: Date; views: bigint; visitors: bigint }[]>`
        SELECT DATE(created_at) AS date,
               COUNT(*) AS views,
               COUNT(DISTINCT session_key) AS visitors
        FROM tenant_visit_log
        WHERE tenant_id = ${tenantDbId}
          AND use_yn = 'Y'
          AND created_at >= ${since}
        GROUP BY DATE(created_at)
        ORDER BY date ASC
      `,
      prisma.tenantVisitLog.groupBy({
        by: ["browserCode"],
        where: { tenantId: tenantDbId, useYn: "Y", createdAt: { gte: since } },
        _count: { _all: true },
      }),
      prisma.tenantVisitLog.groupBy({
        by: ["deviceCode"],
        where: { tenantId: tenantDbId, useYn: "Y", createdAt: { gte: since } },
        _count: { _all: true },
      }),
    ]);

  const uniqueRows = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(DISTINCT session_key) AS count
    FROM tenant_visit_log
    WHERE tenant_id = ${tenantDbId}
      AND use_yn = 'Y'
      AND created_at >= ${since}
  `;

  const todayUniqueRows = await prisma.$queryRaw<{ count: bigint }[]>`
    SELECT COUNT(DISTINCT session_key) AS count
    FROM tenant_visit_log
    WHERE tenant_id = ${tenantDbId}
      AND use_yn = 'Y'
      AND created_at >= ${todayStart}
  `;

  const totalViews = totals._count._all;
  const uniqueVisitors = Number(uniqueRows[0]?.count ?? BigInt(0));

  const browsers: AnalyticsBreakdownItem[] = browserRows
    .map((row) => {
      const code = row.browserCode as BrowserCode;
      const count = row._count._all;
      return {
        code,
        label: BROWSER_LABELS[code] ?? code,
        count,
        pct: pct(count, totalViews),
      };
    })
    .sort((a, b) => b.count - a.count);

  const devices: AnalyticsBreakdownItem[] = deviceRows
    .map((row) => {
      const code = row.deviceCode as DeviceCode;
      const count = row._count._all;
      return {
        code,
        label: DEVICE_LABELS[code] ?? code,
        count,
        pct: pct(count, totalViews),
      };
    })
    .sort((a, b) => b.count - a.count);

  return {
    periodDays: days,
    totalViews,
    uniqueVisitors,
    todayViews: todayTotals._count._all,
    todayVisitors: Number(todayUniqueRows[0]?.count ?? BigInt(0)),
    daily: fillDailySeries(dailyRows, days),
    browsers,
    devices,
  };
}
