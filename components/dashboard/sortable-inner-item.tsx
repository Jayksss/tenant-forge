"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  label: string;
  children: React.ReactNode;
  className?: string;
};

export function SortableInnerItem({ id, label, children, className }: Props) {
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
        "relative rounded-lg bg-background ring-2 ring-primary/30 ring-offset-2 ring-offset-background transition-all",
        isDragging && "z-10 opacity-90 shadow-lg",
        className,
      )}
    >
      <div className="absolute right-2 top-2 z-10">
        <button
          type="button"
          className="flex touch-none cursor-grab items-center gap-1 rounded-md bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground shadow-sm active:cursor-grabbing"
          aria-label={`${label} 순서 바꾸기`}
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="size-3.5 shrink-0" />
          순서
        </button>
      </div>
      <div className="pt-9">{children}</div>
    </div>
  );
}
