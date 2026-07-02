import { CSS, type Transform } from "@dnd-kit/utilities";

export const SORTABLE_TRANSITION = {
  duration: 320,
  easing: "cubic-bezier(0.25, 1, 0.5, 1)",
} as const;

export function sortableStyle(
  transform: Transform | null,
  transition: string | undefined,
  isDragging?: boolean,
) {
  return {
    transform: CSS.Transform.toString(transform),
    transition:
      transition ??
      `transform ${SORTABLE_TRANSITION.duration}ms ${SORTABLE_TRANSITION.easing}`,
    opacity: isDragging ? 0.42 : undefined,
    willChange: transform ? ("transform" as const) : undefined,
  };
}
