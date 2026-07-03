"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  defaultDropAnimation,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragCancelEvent,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  defaultAnimateLayoutChanges,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Eye, EyeOff, GripVertical } from "lucide-react";
import type { Tenant } from "@/lib/tenant-types";
import {
  reorderHomeBlocks,
  reorderNavPagesInPlan,
  reorderSlides,
  ensureSlideIds,
  navPages,
  sortedHomeBlocks,
  editorPlanFingerprint,
  HOME_COPY_LIMITS,
  sanitizeImageUrl,
  MAX_HOME_SLIDES,
  type HomeBlock,
  type HomeBlockType,
  type HomeSlide,
  type SitePlan,
} from "@/lib/site-plan";
import { TenantPublicHome, HOME_BLOCK_LABELS } from "@/components/tenant-site/tenant-public-home";
import { SortableInnerItem } from "@/components/dashboard/sortable-inner-item";
import { saveSitePlanEditorAction } from "@/app/dashboard/tenants/[tenantId]/editor/actions";
import { Tooltip } from "@/components/ui/tooltip";
import { SORTABLE_TRANSITION, sortableStyle } from "@/lib/sortable-motion";
import { cn } from "@/lib/utils";

type Props = {
  tenant: Tenant;
  initialPlan: SitePlan;
};

function SortableBlockShell({
  id,
  label,
  selected,
  hidden,
  onSelect,
  onToggleVisibility,
  innerSortable,
  children,
}: {
  id: HomeBlockType;
  label: string;
  selected: boolean;
  hidden?: boolean;
  onSelect: () => void;
  onToggleVisibility: () => void;
  innerSortable?: {
    itemIds: string[];
  };
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    transition: SORTABLE_TRANSITION,
    animateLayoutChanges: defaultAnimateLayoutChanges,
  });

  const style = sortableStyle(transform, transition, isDragging);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative rounded-xl",
        selected
          ? "z-[1] bg-primary/8 shadow-lg shadow-primary/15 ring-[3px] ring-primary ring-offset-2 ring-offset-background"
          : "ring-2 ring-transparent ring-offset-2 ring-offset-background hover:bg-muted/40 hover:ring-border",
        isDragging && "z-0 shadow-none",
        hidden && !selected && "ring-border",
      )}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onSelect();
      }}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${label} 영역${hidden ? " (숨김)" : ""}${selected ? " (선택됨)" : ""}`}
    >
      {selected ? (
        <div
          className="pointer-events-none absolute inset-y-3 left-0 w-1 rounded-r-full bg-primary"
          aria-hidden
        />
      ) : null}
      <div className="absolute right-2 top-2 z-20 flex flex-wrap items-center justify-end gap-1.5">
        <Tooltip content="잡고 끌어 홈 화면에서 이 영역의 순서를 바꿉니다.">
          <button
            type="button"
            className={cn(
              "flex touch-none items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold shadow-md transition",
              "cursor-grab bg-emerald-600 text-white ring-2 ring-emerald-400/50 hover:bg-emerald-500 active:cursor-grabbing",
              isDragging && "scale-105 ring-emerald-300",
            )}
            aria-label={`${label} 영역 이동`}
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="size-4 shrink-0" />
            순서 바꾸기
          </button>
        </Tooltip>
        <Tooltip
          content={
            hidden
              ? "숨겨 둔 영역을 다시 공개 사이트에 노출합니다. 저장해야 반영됩니다."
              : "이 영역을 숨깁니다. 저장해야 사이트에 반영됩니다."
          }
        >
          <button
            type="button"
            className={cn(
              "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-white shadow-md ring-2 transition",
              hidden
                ? "bg-primary ring-primary/40 hover:bg-primary/90"
                : "bg-red-600 ring-red-400/40 hover:bg-red-500",
            )}
            aria-label={hidden ? `${label} 영역 노출하기` : `${label} 영역 숨기기`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleVisibility();
            }}
          >
            {hidden ? (
              <Eye className="size-3.5 shrink-0" />
            ) : (
              <EyeOff className="size-3.5 shrink-0" />
            )}
            {hidden ? "노출하기" : "숨기기"}
          </button>
        </Tooltip>
      </div>
      <div
        className={cn(
          "border-b border-transparent px-2 pb-1 pt-10",
          selected ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium",
            selected
              ? "bg-primary font-semibold text-primary-foreground shadow-sm"
              : "bg-muted text-muted-foreground",
          )}
        >
          {selected ? (
            <span
              className="size-1.5 rounded-full bg-primary-foreground"
              aria-hidden
            />
          ) : null}
          {label}
          {selected ? " · 선택됨" : ""}
        </span>
      </div>
      <div
        className={cn(
          "relative",
          selected ? "pointer-events-auto" : "pointer-events-none",
        )}
      >
        {selected && innerSortable && innerSortable.itemIds.length > 1 ? (
          <SortableContext
            items={innerSortable.itemIds}
            strategy={verticalListSortingStrategy}
          >
            {children}
          </SortableContext>
        ) : (
          children
        )}
        {hidden ? (
          <div
            className={cn(
              "pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-b-xl transition-all",
              selected
                ? "bg-muted/35 backdrop-blur-[2px]"
                : "bg-zinc-500/45 backdrop-blur-sm",
            )}
            aria-hidden
          >
            <div
              className={cn(
                "flex flex-col items-center gap-2 rounded-2xl border border-border/80 bg-background/90 px-6 py-5 shadow-lg",
                selected && "scale-95 opacity-90",
              )}
            >
              <EyeOff
                className={cn(
                  "text-muted-foreground",
                  selected ? "size-8" : "size-12",
                )}
                strokeWidth={1.75}
              />
              <span className="text-sm font-semibold tracking-tight text-muted-foreground">
                숨김
              </span>
              {!selected ? (
                <span className="text-xs text-muted-foreground/80">
                  클릭하여 선택 · 저장 후 공개 사이트에 반영
                </span>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function cloneEditorPlan(plan: SitePlan): SitePlan {
  return {
    ...plan,
    home: {
      ...plan.home,
      slides: ensureSlideIds(plan.home.slides ?? []),
      blocks: plan.home.blocks.map((b) => ({ ...b })),
    },
    pages: plan.pages.map((p) => ({ ...p })),
  };
}

export function SiteVisualEditor({ tenant, initialPlan }: Props) {
  const router = useRouter();
  const [baseline, setBaseline] = useState<SitePlan>(() =>
    cloneEditorPlan(initialPlan),
  );
  const [plan, setPlan] = useState<SitePlan>(() => cloneEditorPlan(initialPlan));
  const [selectedBlock, setSelectedBlock] = useState<HomeBlockType>("hero");
  const [message, setMessage] = useState<{
    text: string;
    kind: "success" | "error";
  } | null>(null);
  const [pending, startTransition] = useTransition();
  const [editorReady, setEditorReady] = useState(false);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  useEffect(() => {
    setEditorReady(true);
  }, []);

  const isDirty = useMemo(
    () => editorPlanFingerprint(plan) !== editorPlanFingerprint(baseline),
    [plan, baseline],
  );

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  const blockOrder = useMemo(
    () => sortedHomeBlocks(plan).map((b) => b.id),
    [plan],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const updateHome = useCallback(
    (patch: Partial<SitePlan["home"]>) => {
      setPlan((prev) => ({ ...prev, home: { ...prev.home, ...patch } }));
    },
    [],
  );

  const updateBlock = useCallback(
    (id: HomeBlockType, patch: Partial<HomeBlock>) => {
      setPlan((prev) => ({
        ...prev,
        home: {
          ...prev.home,
          blocks: prev.home.blocks.map((b) =>
            b.id === id ? { ...b, ...patch } : b,
          ),
        },
      }));
    },
    [],
  );

  const handleSave = useCallback(() => {
    setMessage(null);
    startTransition(async () => {
      const result = await saveSitePlanEditorAction({
        tenantId: tenant.id,
        home: plan.home,
        pages: plan.pages,
      });
      if (result.ok) {
        const saved = cloneEditorPlan({
          ...plan,
          home: {
            ...plan.home,
            slides: ensureSlideIds(plan.home.slides ?? []),
          },
        });
        setBaseline(saved);
        router.refresh();
        setMessage({
          kind: "success",
          text: "저장되었습니다. 미리보기 탭에서 확인하세요.",
        });
      } else {
        setMessage({
          kind: "error",
          text: result.error ?? "저장에 실패했습니다.",
        });
      }
    });
  }, [plan, router, tenant.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        if (!pending) handleSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleSave, pending]);

  const handleDiscard = useCallback(() => {
    if (!isDirty) return;
    const ok = window.confirm("저장하지 않은 변경을 되돌릴까요?");
    if (!ok) return;
    setPlan(cloneEditorPlan(baseline));
    setMessage(null);
  }, [baseline, isDirty]);

  const selected = plan.home.blocks.find((b) => b.id === selectedBlock);
  const slides = plan.home.slides ?? [];
  const navMenu = useMemo(() => navPages(plan, tenant), [plan, tenant]);

  const slideItemIds = useMemo(
    () => slides.map((s) => s.id!).filter(Boolean),
    [slides],
  );
  const navItemIds = useMemo(
    () => navMenu.map((p) => `nav-${p.id}`),
    [navMenu],
  );

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveDragId(String(event.active.id));
  }, []);

  const handleDragCancel = useCallback((_event: DragCancelEvent) => {
    setActiveDragId(null);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveDragId(null);
      const { active, over } = event;
      if (!over || active.id === over.id) return;

      const activeId = String(active.id);
      const overId = String(over.id);

      if (slideItemIds.includes(activeId) && slideItemIds.includes(overId)) {
        setPlan((prev) => {
          const currentSlides = prev.home.slides ?? [];
          const oldIndex = currentSlides.findIndex((s) => s.id === activeId);
          const newIndex = currentSlides.findIndex((s) => s.id === overId);
          if (oldIndex < 0 || newIndex < 0) return prev;
          return {
            ...prev,
            home: {
              ...prev.home,
              slides: reorderSlides(currentSlides, oldIndex, newIndex),
            },
          };
        });
        return;
      }

      if (navItemIds.includes(activeId) && navItemIds.includes(overId)) {
        const scopeIds =
          selectedBlock === "hero"
            ? navItemIds.slice(0, 3)
            : selectedBlock === "services"
              ? navItemIds
              : [];
        if (!scopeIds.includes(activeId) || !scopeIds.includes(overId)) {
          return;
        }

        const oldIndex = scopeIds.indexOf(activeId);
        const newIndex = scopeIds.indexOf(overId);
        if (oldIndex < 0 || newIndex < 0) return;

        const reordered = [...scopeIds];
        const [moved] = reordered.splice(oldIndex, 1);
        reordered.splice(newIndex, 0, moved);

        const pageIds = reordered.map((sortId) => sortId.replace(/^nav-/, ""));
        setPlan((prev) => reorderNavPagesInPlan(prev, tenant, pageIds));
        return;
      }

      const oldIndex = blockOrder.indexOf(active.id as HomeBlockType);
      const newIndex = blockOrder.indexOf(over.id as HomeBlockType);
      if (oldIndex < 0 || newIndex < 0) return;

      const next = [...blockOrder];
      const [moved] = next.splice(oldIndex, 1);
      next.splice(newIndex, 0, moved);

      setPlan((prev) => ({
        ...prev,
        home: {
          ...prev.home,
          blocks: reorderHomeBlocks(prev.home.blocks, next),
        },
      }));
    },
    [blockOrder, navItemIds, selectedBlock, slideItemIds, tenant],
  );

  const innerSort = useMemo(
    () => ({
      slideItemIds,
      navItemIds,
      wrapSlideItem: (sortId: string, index: number, node: React.ReactNode) => (
        <SortableInnerItem id={sortId} label={`슬라이드 ${index + 1}`}>
          {node}
        </SortableInnerItem>
      ),
      wrapNavItem: (sortId: string, _pageId: string, node: React.ReactNode) => (
        <SortableInnerItem id={sortId} label="메뉴">
          {node}
        </SortableInnerItem>
      ),
    }),
    [slideItemIds, navItemIds],
  );

  const dragOverlayContent = useMemo(() => {
    if (!activeDragId) return null;

    if (blockOrder.includes(activeDragId as HomeBlockType)) {
      const blockId = activeDragId as HomeBlockType;
      return (
        <div className="cursor-grabbing rounded-xl bg-primary/10 px-4 py-3 shadow-2xl ring-2 ring-primary backdrop-blur-sm">
          <p className="text-sm font-semibold text-primary">
            {HOME_BLOCK_LABELS[blockId]}
          </p>
        </div>
      );
    }

    const slideIndex = slides.findIndex((s) => s.id === activeDragId);
    if (slideIndex >= 0) {
      const slide = slides[slideIndex]!;
      return (
        <div className="flex cursor-grabbing gap-3 rounded-lg bg-background p-3 shadow-2xl ring-2 ring-primary">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={slide.url}
            alt=""
            className="h-16 w-28 shrink-0 rounded-lg object-cover"
          />
          <p className="self-center text-sm font-medium">
            슬라이드 {slideIndex + 1}
          </p>
        </div>
      );
    }

    const navIndex = navItemIds.indexOf(activeDragId);
    if (navIndex >= 0) {
      const page = navMenu[navIndex];
      return (
        <div className="cursor-grabbing rounded-xl bg-background px-5 py-3 shadow-2xl ring-2 ring-primary">
          <p className="text-sm font-semibold">{page?.label ?? "메뉴"}</p>
        </div>
      );
    }

    return null;
  }, [activeDragId, blockOrder, navItemIds, navMenu, slides]);

  const getInnerSortable = useCallback(
    (blockId: HomeBlockType) => {
      if (selectedBlock !== blockId) return undefined;

      if (blockId === "slides") {
        if (slideItemIds.length < 2) return undefined;
        return { itemIds: slideItemIds };
      }

      if (blockId === "hero") {
        const ids = navItemIds.slice(0, 3);
        if (ids.length < 2) return undefined;
        return { itemIds: ids };
      }

      if (blockId === "services") {
        if (navItemIds.length < 2) return undefined;
        return { itemIds: navItemIds };
      }

      return undefined;
    },
    [navItemIds, selectedBlock, slideItemIds],
  );

  const addSlide = () => {
    if (slides.length >= MAX_HOME_SLIDES) return;
    updateHome({
      slides: [
        ...slides,
        {
          id: `sl-${Math.random().toString(36).slice(2, 11)}`,
          url: "https://picsum.photos/seed/slide/1200/480",
        },
      ],
    });
    updateBlock("slides", { visible: true });
  };

  const updateSlide = (index: number, patch: Partial<HomeSlide>) => {
    const next = slides.map((s, i) => (i === index ? { ...s, ...patch } : s));
    updateHome({ slides: next });
  };

  const removeSlide = (index: number) => {
    updateHome({ slides: slides.filter((_, i) => i !== index) });
  };

  const deleteBlock = (id: HomeBlockType) => {
    if (id === "slides") {
      updateHome({ slides: [] });
    }
    updateBlock(id, { visible: false });
    setMessage({
      kind: "success",
      text: "영역을 숨겼습니다. 저장하면 공개 사이트에 반영됩니다.",
    });
  };

  const restoreBlock = (id: HomeBlockType) => {
    updateBlock(id, { visible: true });
    setMessage({
      kind: "success",
      text: "영역을 다시 노출했습니다. 저장하면 공개 사이트에 반영됩니다.",
    });
  };

  const visibleBlockCount = plan.home.blocks.filter((b) => b.visible).length;

  const toggleBlockVisibility = (id: HomeBlockType) => {
    const block = plan.home.blocks.find((b) => b.id === id);
    if (block?.visible === false) {
      restoreBlock(id);
      return;
    }
    if (visibleBlockCount <= 1) {
      setMessage({
        kind: "error",
        text: "최소 하나의 영역은 남겨 두세요.",
      });
      return;
    }
    deleteBlock(id);
  };

  if (!editorReady) {
    return (
      <div
        className="space-y-4"
        aria-busy="true"
        aria-label="사이트 편집기 불러오는 중"
      >
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="h-10 animate-pulse rounded-lg bg-muted" />
        </div>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-h-[420px] animate-pulse rounded-xl border border-border bg-card-muted/50 p-4">
            <div className="space-y-4">
              <div className="h-32 rounded-xl bg-muted/80" />
              <div className="h-48 rounded-xl bg-muted/60" />
              <div className="h-36 rounded-xl bg-muted/60" />
            </div>
          </div>
          <div className="min-h-[320px] animate-pulse rounded-xl border border-border bg-card p-4">
            <div className="space-y-3">
              <div className="h-5 w-24 rounded bg-muted" />
              <div className="h-10 rounded-lg bg-muted/80" />
              <div className="h-24 rounded-lg bg-muted/60" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">
            영역을 선택한 뒤, 안쪽 요소의{" "}
            <strong className="text-primary">순서</strong> 버튼으로 배치를 바꿀 수
            있습니다. 영역 우측{" "}
            <strong className="text-primary">순서 바꾸기</strong>로 영역 순서를
            조정하세요.
          </p>
          <p className="text-xs text-muted-foreground">
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
              Ctrl
            </kbd>
            +
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px]">
              S
            </kbd>
            로 저장
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isDirty ? (
            <span className="rounded-full border border-amber-300/60 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-100">
              저장되지 않은 변경
            </span>
          ) : null}
          {isDirty ? (
            <button
              type="button"
              onClick={handleDiscard}
              disabled={pending}
              className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-muted/50 disabled:opacity-50"
            >
              되돌리기
            </button>
          ) : null}
          <Tooltip content="저장한 내용이 방문자에게 어떻게 보이는지 확인합니다.">
            <Link
              href={`/dashboard/tenants/${tenant.id}/preview`}
              className="rounded-lg border border-primary/30 bg-success-muted px-3 py-2 text-sm font-medium text-primary hover:bg-success-muted/80"
            >
              미리보기 →
            </Link>
          </Tooltip>
          <Tooltip content="지금까지 바꾼 홈 화면 내용을 저장합니다.">
            <button
              type="button"
              onClick={handleSave}
              disabled={pending}
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              {pending ? "저장 중…" : "저장"}
            </button>
          </Tooltip>
        </div>
      </div>

      {message ? (
        <p
          className={cn(
            "rounded-lg border px-3 py-2 text-sm",
            message.kind === "success"
              ? "border-success/30 bg-success-muted text-foreground"
              : "border-destructive/30 bg-destructive-muted text-destructive",
          )}
        >
          {message.text}
        </p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div
          className="rounded-xl border border-border bg-card-muted/50 p-4"
          style={{ ["--tenant-accent" as string]: tenant.primaryColor }}
        >
          <DndContext
            id="site-visual-editor"
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragCancel={handleDragCancel}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={blockOrder}
              strategy={verticalListSortingStrategy}
            >
              <TenantPublicHome
                tenant={tenant}
                plan={plan}
                editMode
                selectedBlock={selectedBlock}
                onSelectBlock={setSelectedBlock}
                innerSort={innerSort}
                wrapBlock={(id, label, node) => {
                  const block = plan.home.blocks.find((b) => b.id === id);
                  return (
                    <SortableBlockShell
                      id={id}
                      label={label}
                      selected={selectedBlock === id}
                      hidden={block?.visible === false}
                      innerSortable={getInnerSortable(id)}
                      onSelect={() => setSelectedBlock(id)}
                      onToggleVisibility={() => toggleBlockVisibility(id)}
                    >
                      {node}
                    </SortableBlockShell>
                  );
                }}
              />
            </SortableContext>
            <DragOverlay dropAnimation={defaultDropAnimation}>
              {dragOverlayContent}
            </DragOverlay>
          </DndContext>
        </div>

        <aside className="space-y-4 rounded-xl border border-border bg-card p-4 ring-1 ring-border">
          <div>
            <h2 className="text-sm font-semibold text-foreground">
              {HOME_BLOCK_LABELS[selectedBlock]}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              선택한 영역의 글·표시·내부 순서
            </p>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selected?.visible ?? true}
              onChange={(e) =>
                updateBlock(selectedBlock, { visible: e.target.checked })
              }
              className="size-4 rounded border-zinc-300"
            />
            공개 사이트에 표시
          </label>

          {selected?.visible === false ? (
            <Tooltip content="숨겨 둔 영역을 다시 공개 사이트에 노출합니다." className="w-full">
              <button
                type="button"
                onClick={() => restoreBlock(selectedBlock)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-primary/30 bg-success-muted px-3 py-2 text-sm font-medium text-primary hover:bg-success-muted/80"
              >
                <Eye className="size-4" />
                노출하기
              </button>
            </Tooltip>
          ) : (
            <Tooltip content="이 영역을 홈 화면에서 숨깁니다. 저장 후 반영됩니다." className="w-full">
              <button
                type="button"
                onClick={() => toggleBlockVisibility(selectedBlock)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-500"
              >
                <EyeOff className="size-4" />
                숨기기
              </button>
            </Tooltip>
          )}

          {selectedBlock === "slides" && slides.length >= 2 ? (
            <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-muted-foreground">
              슬라이드를 선택한 상태에서 각 카드의{" "}
              <strong className="text-primary">순서</strong> 버튼으로 재생
              순서를 바꿀 수 있습니다.
            </p>
          ) : null}

          {selectedBlock === "hero" && navMenu.length >= 2 ? (
            <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-muted-foreground">
              히어로 버튼(최대 3개)의{" "}
              <strong className="text-primary">순서</strong>를 끌어 바꿀 수
              있습니다.
            </p>
          ) : null}

          {selectedBlock === "services" && navMenu.length >= 2 ? (
            <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-xs text-muted-foreground">
              서비스 카드의 <strong className="text-primary">순서</strong>를
              끌어 메뉴 순서를 바꿀 수 있습니다.
            </p>
          ) : null}

          {selectedBlock === "hero" ? (
            <div className="space-y-3">
              <label className="block space-y-2 text-sm">
                <span className="font-medium">부제</span>
                <input
                  value={plan.home.subheadline}
                  onChange={(e) =>
                    updateHome({ subheadline: e.target.value })
                  }
                  maxLength={HOME_COPY_LIMITS.subheadline}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </label>
              <label className="block space-y-2 text-sm">
                <span className="font-medium">헤드라인</span>
                <input
                  value={plan.home.headline}
                  onChange={(e) => updateHome({ headline: e.target.value })}
                  maxLength={HOME_COPY_LIMITS.headline}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </label>
              <label className="block space-y-2 text-sm">
                <span className="font-medium">소개</span>
                <textarea
                  rows={4}
                  value={plan.home.intro}
                  onChange={(e) => updateHome({ intro: e.target.value })}
                  maxLength={HOME_COPY_LIMITS.intro}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </label>
            </div>
          ) : null}

          {selectedBlock === "slides" ? (
            <div className="space-y-3">
              <button
                type="button"
                onClick={addSlide}
                disabled={slides.length >= MAX_HOME_SLIDES}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-600 dark:hover:bg-zinc-800"
              >
                슬라이드 추가
              </button>
              {slides.map((slide, i) => {
                const urlValid =
                  !slide.url.trim() || sanitizeImageUrl(slide.url) != null;
                return (
                <div
                  key={slide.id ?? i}
                  className="space-y-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-700"
                >
                  <label className="block space-y-2 text-xs">
                    <span className="font-medium">이미지 URL</span>
                    <input
                      value={slide.url}
                      onChange={(e) =>
                        updateSlide(i, { url: e.target.value })
                      }
                      placeholder="https://..."
                      className={cn(
                        "w-full rounded border px-2 py-1.5 font-mono text-xs dark:bg-zinc-950",
                        urlValid
                          ? "border-zinc-300 dark:border-zinc-700"
                          : "border-red-400 dark:border-red-700",
                      )}
                    />
                    {!urlValid ? (
                      <span className="text-red-600 dark:text-red-400">
                        http:// 또는 https:// 로 시작하는 주소만 사용할 수 있습니다.
                      </span>
                    ) : null}
                  </label>
                  <label className="block space-y-2 text-xs">
                    <span className="font-medium">캡션 (선택)</span>
                    <input
                      value={slide.caption ?? ""}
                      onChange={(e) =>
                        updateSlide(i, { caption: e.target.value })
                      }
                      maxLength={HOME_COPY_LIMITS.slideCaption}
                      className="w-full rounded border border-zinc-300 px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => removeSlide(i)}
                    className="text-xs text-red-700 hover:underline dark:text-red-400"
                  >
                    삭제
                  </button>
                </div>
              );
              })}
            </div>
          ) : null}

          {selectedBlock === "services" ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              메뉴 항목은 아래 <strong>추가 페이지</strong>에서 만들거나,{" "}
              <strong>기능</strong> 탭에서 기능을 켜면 자동으로 반영됩니다.
            </p>
          ) : null}

          <div className="border-t border-border pt-4">
            <p className="text-xs font-medium text-muted-foreground">영역 순서</p>
            <ol className="mt-2 space-y-1 text-sm">
              {blockOrder.map((id, i) => {
                const block = plan.home.blocks.find((b) => b.id === id);
                const isSelected = selectedBlock === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setSelectedBlock(id)}
                      aria-current={isSelected ? "true" : undefined}
                      className={cn(
                        "w-full rounded-lg border px-2.5 py-2 text-left transition-colors",
                        isSelected
                          ? "border-primary bg-primary/10 font-semibold text-primary shadow-sm"
                          : "border-transparent hover:border-border hover:bg-muted",
                        block?.visible === false && "opacity-50 line-through",
                      )}
                    >
                      {i + 1}. {HOME_BLOCK_LABELS[id]}
                      {block?.visible === false ? " (숨김)" : ""}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>

          <Tooltip content="지금까지 바꾼 홈 화면 내용을 저장합니다." className="w-full">
            <button
              type="button"
              onClick={handleSave}
              disabled={pending}
              className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              {pending ? "저장 중…" : "저장"}
            </button>
          </Tooltip>
        </aside>
      </div>
    </div>
  );
}
