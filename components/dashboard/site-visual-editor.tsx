"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import type { Tenant } from "@/lib/tenant-types";
import {
  reorderHomeBlocks,
  sortedHomeBlocks,
  type HomeBlock,
  type HomeBlockType,
  type HomeSlide,
  type SitePlan,
} from "@/lib/site-plan";
import { TenantPublicHome, HOME_BLOCK_LABELS } from "@/components/tenant-site/tenant-public-home";
import { saveSitePlanEditorAction } from "@/app/dashboard/tenants/[tenantId]/editor/actions";
import { Tooltip } from "@/components/ui/tooltip";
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
  onDelete,
  children,
}: {
  id: HomeBlockType;
  label: string;
  selected: boolean;
  hidden?: boolean;
  onSelect: () => void;
  onDelete: () => void;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative rounded-xl ring-2 ring-offset-2 ring-offset-white transition dark:ring-offset-zinc-950",
        selected ? "ring-emerald-500" : "ring-transparent hover:ring-zinc-300 dark:hover:ring-zinc-600",
        isDragging && "z-10 opacity-90 shadow-lg",
        hidden && "opacity-60",
      )}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onSelect();
      }}
      role="button"
      tabIndex={0}
    >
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
        <Tooltip content="이 영역을 숨깁니다. 저장해야 사이트에 반영됩니다.">
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white shadow-md ring-2 ring-red-400/40 hover:bg-red-500"
            aria-label={`${label} 영역 숨기기`}
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
          >
            <Trash2 className="size-3.5 shrink-0" />
            숨기기
          </button>
        </Tooltip>
      </div>
      <div className="pointer-events-none border-b border-transparent px-2 pb-1 pt-10">
        <span
          className={cn(
            "inline-flex rounded-md px-2 py-0.5 text-xs font-medium",
            hidden
              ? "bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-100"
              : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
          )}
        >
          {label}
          {hidden ? " · 숨김" : ""}
        </span>
      </div>
      <div className="pointer-events-none">{children}</div>
    </div>
  );
}

export function SiteVisualEditor({ tenant, initialPlan }: Props) {
  const router = useRouter();
  const [plan, setPlan] = useState<SitePlan>(initialPlan);
  const [selectedBlock, setSelectedBlock] = useState<HomeBlockType>("hero");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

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

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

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
  };

  const handleSave = () => {
    setMessage(null);
    startTransition(async () => {
      const result = await saveSitePlanEditorAction({
        tenantId: tenant.id,
        home: plan.home,
      });
      if (result.ok) {
        router.refresh();
        setMessage("저장되었습니다. 미리보기 탭에서 확인하세요.");
      } else {
        setMessage(result.error ?? "저장에 실패했습니다.");
      }
    });
  };

  const selected = plan.home.blocks.find((b) => b.id === selectedBlock);
  const slides = plan.home.slides ?? [];

  const addSlide = () => {
    if (slides.length >= 8) return;
    updateHome({
      slides: [...slides, { url: "https://picsum.photos/seed/slide/1200/480" }],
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
    setMessage("영역을 숨겼습니다. 저장하면 공개 사이트에 반영됩니다.");
  };

  const restoreBlock = (id: HomeBlockType) => {
    updateBlock(id, { visible: true });
  };

  const visibleBlockCount = plan.home.blocks.filter((b) => b.visible).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          각 영역 우측 <strong className="text-emerald-700 dark:text-emerald-400">순서 바꾸기</strong>{" "}
          를 끌어 순서를 바꾸고,{" "}
          <strong className="text-red-700 dark:text-red-400">숨기기</strong>로 화면에서
          안 보이게 할 수 있습니다.
        </p>
        <div className="flex flex-wrap gap-2">
          <Tooltip content="메뉴·추가 페이지·홈 글 등 자세한 설정 화면으로 이동합니다.">
            <Link
              href={`/dashboard/tenants/${tenant.id}/site-plan`}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
            >
              페이지·메뉴 설정
            </Link>
          </Tooltip>
          <Tooltip content="저장한 내용이 방문자에게 어떻게 보이는지 확인합니다.">
            <Link
              href={`/dashboard/tenants/${tenant.id}/preview`}
              className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100"
            >
              미리보기 →
            </Link>
          </Tooltip>
          <Tooltip content="지금까지 바꾼 홈 화면 내용을 저장합니다. 저장해야 미리보기에 반영됩니다.">
            <button
              type="button"
              onClick={handleSave}
              disabled={pending}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {pending ? "저장 중…" : "저장"}
            </button>
          </Tooltip>
        </div>
      </div>

      {message ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
          {message}
        </p>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div
          className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-950/50"
          style={{ ["--tenant-accent" as string]: tenant.primaryColor }}
        >
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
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
                wrapBlock={(id, label, node) => {
                  const block = plan.home.blocks.find((b) => b.id === id);
                  return (
                    <SortableBlockShell
                      id={id}
                      label={label}
                      selected={selectedBlock === id}
                      hidden={block?.visible === false}
                      onSelect={() => setSelectedBlock(id)}
                      onDelete={() => {
                        if (visibleBlockCount <= 1 && block?.visible !== false) {
                          setMessage("최소 하나의 영역은 남겨 두세요.");
                          return;
                        }
                        deleteBlock(id);
                      }}
                    >
                      {node}
                    </SortableBlockShell>
                  );
                }}
              />
            </SortableContext>
          </DndContext>
        </div>

        <aside className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <h2 className="text-sm font-semibold">
              {HOME_BLOCK_LABELS[selectedBlock]}
            </h2>
            <p className="mt-1 text-xs text-zinc-500">선택한 영역의 글·표시 여부</p>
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
            <Tooltip content="숨겨 둔 영역을 다시 홈 화면에 표시합니다." className="w-full">
              <button
                type="button"
                onClick={() => restoreBlock(selectedBlock)}
                className="w-full rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900 hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100"
              >
                다시 보이기
              </button>
            </Tooltip>
          ) : (
            <Tooltip content="이 영역을 홈 화면에서 숨깁니다. 저장 후 반영됩니다." className="w-full">
              <button
                type="button"
                onClick={() => {
                  if (visibleBlockCount <= 1) {
                    setMessage("최소 하나의 영역은 남겨 두세요.");
                    return;
                  }
                  deleteBlock(selectedBlock);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-500"
              >
                <Trash2 className="size-4" />
                이 영역 숨기기
              </button>
            </Tooltip>
          )}

          {selectedBlock === "hero" ? (
            <div className="space-y-3">
              <label className="block space-y-1 text-sm">
                <span className="font-medium">부제</span>
                <input
                  value={plan.home.subheadline}
                  onChange={(e) =>
                    updateHome({ subheadline: e.target.value })
                  }
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">헤드라인</span>
                <input
                  value={plan.home.headline}
                  onChange={(e) => updateHome({ headline: e.target.value })}
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
              </label>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">소개</span>
                <textarea
                  rows={4}
                  value={plan.home.intro}
                  onChange={(e) => updateHome({ intro: e.target.value })}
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
                disabled={slides.length >= 8}
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-50 disabled:opacity-40 dark:border-zinc-600 dark:hover:bg-zinc-800"
              >
                슬라이드 추가
              </button>
              {slides.map((slide, i) => (
                <div
                  key={i}
                  className="space-y-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-700"
                >
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">이미지 URL</span>
                    <input
                      value={slide.url}
                      onChange={(e) =>
                        updateSlide(i, { url: e.target.value })
                      }
                      className="w-full rounded border border-zinc-300 px-2 py-1.5 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">캡션 (선택)</span>
                    <input
                      value={slide.caption ?? ""}
                      onChange={(e) =>
                        updateSlide(i, { caption: e.target.value })
                      }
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
              ))}
            </div>
          ) : null}

          {selectedBlock === "services" ? (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              메뉴 항목은 <strong>페이지·메뉴</strong> 탭에서 추가 페이지를 만들거나,{" "}
              <strong>기능</strong> 탭에서 기능을 켜면 자동으로 반영됩니다.
            </p>
          ) : null}

          <div className="border-t border-zinc-100 pt-4 dark:border-zinc-800">
            <p className="text-xs font-medium text-zinc-500">영역 순서</p>
            <ol className="mt-2 space-y-1 text-sm">
              {blockOrder.map((id, i) => {
                const block = plan.home.blocks.find((b) => b.id === id);
                return (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => setSelectedBlock(id)}
                      className={cn(
                        "w-full rounded px-2 py-1 text-left",
                        selectedBlock === id
                          ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100"
                          : "hover:bg-zinc-100 dark:hover:bg-zinc-800",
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
              className="w-full rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
            >
              {pending ? "저장 중…" : "저장"}
            </button>
          </Tooltip>
        </aside>
      </div>
    </div>
  );
}
