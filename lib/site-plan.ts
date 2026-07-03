import type { ModuleId } from "./modules";
import { MODULE_LABELS, isModuleId } from "./modules";
import type { Tenant } from "./tenant-types";
import {
  normalizeBookingSettings,
  type BookingScheduleSettings,
} from "./booking-settings";
import {
  normalizeAccessSettings,
  type SiteAccessSettings,
} from "./access-settings";

export type { SiteAccessSettings } from "./access-settings";
export type { GuestMemberMode, ForumPostMode } from "./access-settings";

export type SitePageType = "home" | "module" | "custom";

/** 홈 화면 섹션 블록 (순서·표시 제어) */
export type HomeBlockType = "slides" | "hero" | "services";

export type HomeBlock = {
  id: HomeBlockType;
  type: HomeBlockType;
  order: number;
  visible: boolean;
};

export const HOME_BLOCK_TYPES: HomeBlockType[] = ["slides", "hero", "services"];

/** 메인 화면 슬라이드 한 장 (이미지 주소만 넣으면 됨) */
export type HomeSlide = {
  /** 편집기 드래그 정렬용 안정 ID */
  id?: string;
  url: string;
  caption?: string;
};

function newSlideId(): string {
  return `sl-${Math.random().toString(36).slice(2, 11)}`;
}

export function ensureSlideIds(slides: HomeSlide[]): HomeSlide[] {
  return slides.map((slide, index) =>
    slide.id?.trim()
      ? slide
      : { ...slide, id: newSlideId() + (index > 0 ? `-${index}` : "") },
  );
}

export const MAX_HOME_SLIDES = 8;

export const HOME_COPY_LIMITS = {
  headline: 120,
  subheadline: 200,
  intro: 2000,
  slideCaption: 120,
} as const;

/** 비주얼 에디터 변경 여부 비교용 */
export function editorPlanFingerprint(plan: SitePlan): string {
  return JSON.stringify({
    home: {
      headline: plan.home.headline,
      subheadline: plan.home.subheadline,
      intro: plan.home.intro,
      slides: (plan.home.slides ?? []).map((s) => ({
        id: s.id,
        url: s.url,
        caption: s.caption ?? "",
      })),
      blocks: plan.home.blocks.map((b) => ({
        id: b.id,
        order: b.order,
        visible: b.visible,
      })),
    },
    pages: plan.pages.map((p) => ({
      id: p.id,
      order: p.order,
      inNav: p.inNav,
      label: p.label,
      path: p.path,
    })),
  });
}

export function normalizeHomeCopy(home: SitePlan["home"]): SitePlan["home"] {
  return {
    ...home,
    headline: home.headline.trim().slice(0, HOME_COPY_LIMITS.headline),
    subheadline: home.subheadline.trim().slice(0, HOME_COPY_LIMITS.subheadline),
    intro: home.intro.trim().slice(0, HOME_COPY_LIMITS.intro),
    slides: ensureSlideIds(home.slides ?? []),
    blocks: normalizeHomeBlocks(home.blocks),
  };
}

export type SitePage = {
  id: string;
  type: SitePageType;
  label: string;
  /** URL path segment: "" = home, "forum" = module, "about" = custom */
  path: string;
  moduleId?: ModuleId;
  customBody?: string;
  /** 커스텀 페이지 상단 대표 이미지 */
  imageUrl?: string;
  inNav: boolean;
  order: number;
};

export type SitePlan = {
  version: 1;
  home: {
    headline: string;
    subheadline: string;
    intro: string;
    slides: HomeSlide[];
    blocks: HomeBlock[];
  };
  pages: SitePage[];
  /** 예약 일정·영업시간 설정 */
  booking?: BookingScheduleSettings;
  /** 비회원·회원 이용 방식 */
  access?: SiteAccessSettings;
};

export function defaultHomeBlocks(): HomeBlock[] {
  return HOME_BLOCK_TYPES.map((type, order) => ({
    id: type,
    type,
    order,
    visible: type !== "slides",
  }));
}

export function normalizeHomeBlocks(raw: unknown): HomeBlock[] {
  const defaults = defaultHomeBlocks();
  if (!Array.isArray(raw)) return defaults;

  const byId = new Map<HomeBlockType, HomeBlock>();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const type = (item as HomeBlock).type;
    if (!HOME_BLOCK_TYPES.includes(type)) continue;
    byId.set(type, {
      id: type,
      type,
      order: typeof (item as HomeBlock).order === "number" ? (item as HomeBlock).order : 0,
      visible: (item as HomeBlock).visible !== false,
    });
  }

  const merged = HOME_BLOCK_TYPES.map((type) => byId.get(type) ?? defaults.find((b) => b.type === type)!);
  return merged
    .sort((a, b) => a.order - b.order)
    .map((b, i) => ({ ...b, order: i }));
}

export function sortedHomeBlocks(plan: SitePlan): HomeBlock[] {
  return [...plan.home.blocks].sort((a, b) => a.order - b.order);
}

export function reorderHomeBlocks(
  blocks: HomeBlock[],
  orderedIds: HomeBlockType[],
): HomeBlock[] {
  const byId = new Map(blocks.map((b) => [b.id, b]));
  return orderedIds
    .map((id, order) => {
      const block = byId.get(id);
      if (!block) return null;
      return { ...block, order };
    })
    .filter((b): b is HomeBlock => b !== null);
}

export function reorderSlides(
  slides: HomeSlide[],
  fromIndex: number,
  toIndex: number,
): HomeSlide[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= slides.length ||
    toIndex >= slides.length ||
    fromIndex === toIndex
  ) {
    return slides;
  }
  const next = [...slides];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

/** 메뉴(네비) 페이지 순서 변경. orderedNavIds는 바꿀 앞쪽 순서 또는 전체 nav id 목록 */
export function reorderNavPagesInPlan(
  plan: SitePlan,
  tenant: Tenant,
  orderedNavIds: string[],
): SitePlan {
  const navList = navPages(plan, tenant);
  const allNavIds = navList.map((p) => p.id);
  const finalNavIds =
    orderedNavIds.length >= allNavIds.length
      ? orderedNavIds
      : [
          ...orderedNavIds,
          ...allNavIds.filter((id) => !orderedNavIds.includes(id)),
        ];

  const minNavOrder = navList.length
    ? Math.min(...navList.map((p) => p.order))
    : 0;
  const orderMap = new Map(finalNavIds.map((id, i) => [id, minNavOrder + i]));

  return {
    ...plan,
    pages: plan.pages.map((p) =>
      orderMap.has(p.id) ? { ...p, order: orderMap.get(p.id)! } : p,
    ),
  };
}

/** http(s) 이미지 주소만 허용 */
export function sanitizeImageUrl(raw: string): string | null {
  const s = raw.trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.href;
  } catch {
    return null;
  }
}

export function parseHomeSlides(raw: unknown): HomeSlide[] {
  if (!Array.isArray(raw)) return [];
  const out: HomeSlide[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const url = sanitizeImageUrl(String((item as HomeSlide).url ?? ""));
    if (!url) continue;
    const caption = (item as HomeSlide).caption;
    const rawId = (item as HomeSlide).id;
    out.push({
      id: typeof rawId === "string" && rawId.trim() ? rawId.trim() : newSlideId(),
      url,
      caption:
        typeof caption === "string" && caption.trim()
          ? caption.trim().slice(0, 120)
          : undefined,
    });
    if (out.length >= MAX_HOME_SLIDES) break;
  }
  return out;
}

export type PreviewPageEntry = {
  id: string;
  label: string;
  /** path after /t/{slug}, e.g. "" or "/forum" or "/about" */
  sitePath: string;
  type: SitePageType;
};

export type SitePlanTenantContext = Pick<
  Tenant,
  "name" | "tagline" | "modules" | "slug"
>;

export function defaultSitePlan(tenant: SitePlanTenantContext): SitePlan {
  const pages: SitePage[] = [];
  let order = 0;

  pages.push({
    id: "home",
    type: "home",
    label: "홈",
    path: "",
    inNav: true,
    order: order++,
  });

  const moduleOrder: ModuleId[] = [
    "forum",
    "booking",
    "members",
    "payments",
    "cms",
    "notifications",
  ];

  for (const moduleId of moduleOrder) {
    if (!tenant.modules[moduleId]) continue;
    pages.push({
      id: `mod-${moduleId}`,
      type: "module",
      label: MODULE_LABELS[moduleId],
      path: moduleId,
      moduleId,
      inNav: true,
      order: order++,
    });
  }

  return {
    version: 1,
    home: {
      headline: tenant.tagline ?? `${tenant.name}에 오신 것을 환영합니다`,
      subheadline: tenant.name,
      intro:
        "아래 메뉴에서 필요한 서비스로 이동할 수 있습니다. 문의나 예약이 필요하시면 언제든지 연락 주세요.",
      slides: [],
      blocks: defaultHomeBlocks(),
    },
    pages,
  };
}

export function parseSitePlanJson(
  json: string | null | undefined,
  tenant: SitePlanTenantContext,
): SitePlan {
  const fallback = defaultSitePlan(tenant);
  if (!json?.trim()) return fallback;

  try {
    const raw = JSON.parse(json) as Partial<SitePlan>;
    if (raw.version !== 1 || !raw.home || !Array.isArray(raw.pages)) {
      return fallback;
    }

    const pages = raw.pages
      .filter((p) => p && typeof p.id === "string" && typeof p.label === "string")
      .map((p, i) => ({
        id: p.id!,
        type: (p.type ?? "custom") as SitePageType,
        label: p.label!,
        path: typeof p.path === "string" ? p.path.replace(/^\/+/, "") : "",
        moduleId:
          p.moduleId && isModuleId(p.moduleId) ? p.moduleId : undefined,
        customBody: typeof p.customBody === "string" ? p.customBody : undefined,
        imageUrl:
          typeof p.imageUrl === "string"
            ? sanitizeImageUrl(p.imageUrl) ?? undefined
            : undefined,
        inNav: p.inNav !== false,
        order: typeof p.order === "number" ? p.order : i,
      }))
      .sort((a, b) => a.order - b.order);

    return {
      version: 1,
      home: {
        headline:
          typeof raw.home.headline === "string"
            ? raw.home.headline
            : fallback.home.headline,
        subheadline:
          typeof raw.home.subheadline === "string"
            ? raw.home.subheadline
            : fallback.home.subheadline,
        intro:
          typeof raw.home.intro === "string"
            ? raw.home.intro
            : fallback.home.intro,
        slides: parseHomeSlides(
          (raw.home as { slides?: unknown }).slides ?? [],
        ),
        blocks: normalizeHomeBlocks(
          (raw.home as { blocks?: unknown }).blocks,
        ),
      },
      pages: pages.length ? pages : fallback.pages,
      booking: normalizeBookingSettings(
        (raw as { booking?: unknown }).booking,
      ),
      access: normalizeAccessSettings(
        (raw as { access?: unknown }).access,
      ),
    };
  } catch {
    return fallback;
  }
}

export function serializeSitePlan(plan: SitePlan): string {
  return JSON.stringify(plan);
}

/** Sync module pages in plan when modules change (keeps custom pages). */
export function syncSitePlanModules(plan: SitePlan, tenant: Tenant): SitePlan {
  const customs = plan.pages.filter((p) => p.type === "custom");
  const fresh = defaultSitePlan(tenant);
  const home = plan.pages.find((p) => p.type === "home") ?? fresh.pages[0];
  const modules = fresh.pages.filter((p) => p.type === "module");

  let order = 0;
  const pages: SitePage[] = [
    { ...home, order: order++ },
    ...modules.map((m) => ({ ...m, order: order++ })),
    ...customs.map((c) => ({ ...c, order: order++ })),
  ];

  return {
    ...plan,
    home: {
      ...plan.home,
      slides: plan.home.slides ?? [],
      blocks: plan.home.blocks?.length
        ? plan.home.blocks
        : defaultHomeBlocks(),
    },
    booking: plan.booking ?? normalizeBookingSettings(undefined),
    access: plan.access ?? normalizeAccessSettings(undefined),
    pages,
  };
}

export function navPages(plan: SitePlan, tenant: Tenant): SitePage[] {
  return plan.pages
    .filter((p) => {
      if (!p.inNav || p.type === "home") return false;
      if (p.type === "module" && p.moduleId) {
        return tenant.modules[p.moduleId];
      }
      return p.type === "custom";
    })
    .sort((a, b) => a.order - b.order);
}

export function findSitePage(
  plan: SitePlan,
  pathSegment: string,
): SitePage | undefined {
  const key = pathSegment.replace(/^\/+/, "");
  if (!key) {
    return plan.pages.find((p) => p.type === "home");
  }
  return plan.pages.find((p) => p.path === key);
}

export function buildPreviewSitemap(
  tenant: Tenant,
  plan: SitePlan,
): PreviewPageEntry[] {
  const entries: PreviewPageEntry[] = [];

  const home = plan.pages.find((p) => p.type === "home");
  if (home) {
    entries.push({
      id: home.id,
      label: home.label,
      sitePath: "",
      type: "home",
    });
  }

  for (const p of navPages(plan, tenant)) {
    entries.push({
      id: p.id,
      label: p.label,
      sitePath: `/${p.path}`,
      type: p.type,
    });
  }

  return entries;
}

export function tenantSitePath(tenantSlug: string, sitePath: string): string {
  const base = `/t/${tenantSlug}`;
  if (!sitePath || sitePath === "/") return base;
  return `${base}${sitePath.startsWith("/") ? sitePath : `/${sitePath}`}`;
}

/** 미리보기 iframe 캐시 무효화용 (공개 페이지는 v 파라미터 무시) */
export function tenantPreviewUrl(
  tenantSlug: string,
  sitePath = "",
  opts?: { preview?: boolean; revision?: string },
): string {
  const url = tenantSitePath(tenantSlug, sitePath);
  const params = new URLSearchParams();
  if (opts?.preview) params.set("tfPreview", "1");
  if (opts?.revision) params.set("v", opts.revision);
  const q = params.toString();
  return q ? `${url}?${q}` : url;
}

export function portalHost(slug: string): string {
  const port = process.env.PORT ?? "20600";
  return `${slug}.localhost:${port}`;
}

export function portalOrigin(slug: string): string {
  return `http://${portalHost(slug)}`;
}

export function portalUrl(
  slug: string,
  sitePath = "",
  preview = false,
  revision?: string,
): string {
  const origin = portalOrigin(slug);
  const path = sitePath && sitePath !== "/" ? sitePath : "";
  const params = new URLSearchParams();
  if (preview) params.set("tfPreview", "1");
  if (revision) params.set("v", revision);
  const q = params.toString();
  return `${origin}${path}${q ? `?${q}` : ""}`;
}
