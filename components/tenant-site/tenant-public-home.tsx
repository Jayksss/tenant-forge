"use client";

import { Fragment } from "react";
import Link from "next/link";
import type { Tenant } from "@/lib/tenant-types";
import {
  navPages,
  sortedHomeBlocks,
  type HomeBlockType,
  type SitePlan,
} from "@/lib/site-plan";
import { HomeHeroSlider } from "@/components/tenant-site/home-hero-slider";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
      {children}
    </h2>
  );
}

const BLOCK_LABELS: Record<HomeBlockType, string> = {
  slides: "메인 슬라이드",
  hero: "히어로 · 소개",
  services: "서비스 메뉴",
};

type HomeBlockRenderProps = {
  tenant: Tenant;
  plan: SitePlan;
  editMode?: boolean;
  selectedBlock?: HomeBlockType | null;
  onSelectBlock?: (id: HomeBlockType) => void;
  wrapBlock?: (id: HomeBlockType, label: string, node: React.ReactNode) => React.ReactNode;
  /** 선택된 영역 안 요소 순서 편집 */
  innerSort?: {
    slideItemIds: string[];
    navItemIds: string[];
    navLimit?: number;
    wrapSlideItem: (sortId: string, index: number, node: React.ReactNode) => React.ReactNode;
    wrapNavItem: (sortId: string, pageId: string, node: React.ReactNode) => React.ReactNode;
  };
};

function HomeSlidesSection({
  plan,
  editMode,
  innerSort,
  slidesBlockSelected,
}: Pick<HomeBlockRenderProps, "plan" | "editMode" | "innerSort"> & {
  slidesBlockSelected?: boolean;
}) {
  const slides = plan.home.slides ?? [];
  if (slides.length === 0) {
    if (!editMode) return null;
    return (
      <div className="rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 px-6 py-12 text-center text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900/40">
        슬라이드 이미지가 없습니다. 오른쪽 패널에서 URL을 추가하세요.
      </div>
    );
  }

  if (editMode && innerSort && slidesBlockSelected) {
    return (
      <div className="flex flex-col gap-3">
        {slides.map((slide, index) => {
          const sortId = slide.id ?? innerSort.slideItemIds[index] ?? `slide-${index}`;
          const card = (
            <div className="flex gap-3 p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.url}
                alt={slide.caption ?? `슬라이드 ${index + 1}`}
                className="h-16 w-28 shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium text-zinc-800 dark:text-zinc-200">
                  슬라이드 {index + 1}
                </p>
                {slide.caption ? (
                  <p className="mt-0.5 truncate text-zinc-500">{slide.caption}</p>
                ) : null}
              </div>
            </div>
          );
          return (
            <Fragment key={sortId}>
              {innerSort.wrapSlideItem(sortId, index, card)}
            </Fragment>
          );
        })}
      </div>
    );
  }

  return <HomeHeroSlider slides={slides} />;
}

function HomeHeroSection({
  tenant,
  plan,
  editMode,
  innerSort,
  heroBlockSelected,
}: Pick<HomeBlockRenderProps, "tenant" | "plan" | "editMode" | "innerSort"> & {
  heroBlockSelected?: boolean;
}) {
  const menu = navPages(plan, tenant);
  const hasExtras = menu.length > 0;
  const { home } = plan;
  const ctaMenu = menu.slice(0, 3);

  const renderCta = (p: (typeof menu)[0], index: number) => {
    const link = (
      <Link
        href={`/t/${tenant.slug}/${p.path}`}
        className={
          p.type === "module" && p.moduleId === "booking"
            ? "inline-flex w-full rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90"
            : "inline-flex w-full rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        }
        style={
          p.type === "module" && p.moduleId === "booking"
            ? { backgroundColor: "var(--tenant-accent)" }
            : undefined
        }
        {...(editMode
          ? { onClick: (e: React.MouseEvent) => e.preventDefault() }
          : {})}
      >
        {p.label}
      </Link>
    );

    if (editMode && innerSort && heroBlockSelected) {
      const sortId = innerSort.navItemIds[index];
      if (sortId) {
        return innerSort.wrapNavItem(sortId, p.id, link);
      }
    }
    return link;
  };

  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-gradient-to-br from-zinc-50 via-white to-emerald-50/40 px-6 py-12 shadow-sm dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-950 dark:to-emerald-950/20 sm:px-10 sm:py-16">
      <div className="relative max-w-2xl">
        <p
          className="text-sm font-medium"
          style={{ color: "var(--tenant-accent)" }}
        >
          {home.subheadline || tenant.name}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
          {home.headline}
        </h1>
        <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
          {home.intro}
        </p>
        {hasExtras ? (
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {ctaMenu.map((p, index) => (
              <div key={p.id} className="min-w-[8rem] flex-1 sm:flex-none">
                {renderCta(p, index)}
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function HomeServicesSection({
  tenant,
  plan,
  editMode,
  innerSort,
  servicesBlockSelected,
}: Pick<HomeBlockRenderProps, "tenant" | "plan" | "editMode" | "innerSort"> & {
  servicesBlockSelected?: boolean;
}) {
  const menu = navPages(plan, tenant);
  const hasExtras = menu.length > 0;

  if (!hasExtras) {
    return (
      <section className="rounded-2xl border border-zinc-200 bg-zinc-50/80 px-6 py-10 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          아직 공개 메뉴가 없습니다. 관리 화면에서 기능을 켜거나 추가 페이지를
          추가하세요.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <SectionTitle>이용 가능한 서비스</SectionTitle>
      <ul className="grid gap-4 sm:grid-cols-2">
        {menu.map((p, index) => {
          const card = (
            <Link
              href={`/t/${tenant.slug}/${p.path}`}
              className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-emerald-300/80 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-emerald-800/60"
              {...(editMode
                ? { onClick: (e: React.MouseEvent) => e.preventDefault() }
                : {})}
            >
              <span className="text-base font-medium text-zinc-900 group-hover:text-emerald-800 dark:text-zinc-100 dark:group-hover:text-emerald-300">
                {p.label}
              </span>
              <span className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                {p.type === "custom"
                  ? "안내 페이지"
                  : p.moduleId === "forum"
                    ? "공지와 소식을 확인하세요."
                    : p.moduleId === "members"
                      ? "회원 가입 및 로그인입니다."
                      : p.moduleId === "booking"
                        ? "예약할 수 있습니다."
                        : "서비스 페이지"}
              </span>
              <span className="mt-4 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                이동 →
              </span>
            </Link>
          );

          const sortId = innerSort?.navItemIds[index];
          const wrapped =
            editMode && innerSort && servicesBlockSelected && sortId
              ? innerSort.wrapNavItem(sortId, p.id, card)
              : card;

          return (
            <li key={p.id}>{wrapped}</li>
          );
        })}
      </ul>
    </section>
  );
}

function renderBlockContent(
  type: HomeBlockType,
  props: HomeBlockRenderProps,
): React.ReactNode {
  const selected = props.selectedBlock === type;
  switch (type) {
    case "slides":
      return (
        <HomeSlidesSection
          plan={props.plan}
          editMode={props.editMode}
          innerSort={props.innerSort}
          slidesBlockSelected={selected}
        />
      );
    case "hero":
      return (
        <HomeHeroSection
          tenant={props.tenant}
          plan={props.plan}
          editMode={props.editMode}
          innerSort={props.innerSort}
          heroBlockSelected={selected}
        />
      );
    case "services":
      return (
        <HomeServicesSection
          tenant={props.tenant}
          plan={props.plan}
          editMode={props.editMode}
          innerSort={props.innerSort}
          servicesBlockSelected={selected}
        />
      );
  }
}

export function TenantPublicHome({
  tenant,
  plan,
  editMode = false,
  selectedBlock = null,
  onSelectBlock,
  wrapBlock,
  innerSort,
}: {
  tenant: Tenant;
  plan: SitePlan;
  editMode?: boolean;
  selectedBlock?: HomeBlockType | null;
  onSelectBlock?: (id: HomeBlockType) => void;
  wrapBlock?: (id: HomeBlockType, label: string, node: React.ReactNode) => React.ReactNode;
  innerSort?: HomeBlockRenderProps["innerSort"];
}) {
  const props: HomeBlockRenderProps = {
    tenant,
    plan,
    editMode,
    selectedBlock,
    onSelectBlock,
    wrapBlock,
    innerSort,
  };

  const blocks = sortedHomeBlocks(plan).filter((b) => b.visible || editMode);

  return (
    <div
      className={
        editMode && wrapBlock ? "flex flex-col gap-12" : "space-y-12"
      }
    >
      {blocks.map((block) => {
        const content = renderBlockContent(block.type, props);
        const label = BLOCK_LABELS[block.type];

        if (editMode && wrapBlock) {
          return (
            <Fragment key={block.id}>
              {wrapBlock(block.id, label, content)}
            </Fragment>
          );
        }

        if (!block.visible) return null;

        return <div key={block.id}>{content}</div>;
      })}
    </div>
  );
}

export { BLOCK_LABELS as HOME_BLOCK_LABELS };
