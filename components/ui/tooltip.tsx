"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";

type Side = "top" | "bottom" | "left" | "right";

type TooltipProps = {
  content: string;
  children: React.ReactNode;
  /** 선호 방향. 공간이 부족하면 맞은편으로 자동 전환 */
  side?: Side;
  className?: string;
};

const VIEWPORT_PAD = 8;
const GAP = 6;

const OPPOSITE: Record<Side, Side> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

function spaceForSide(
  side: Side,
  rect: DOMRect,
  vw: number,
  vh: number,
  tipW: number,
  tipH: number,
): number {
  switch (side) {
    case "top":
      return rect.top - VIEWPORT_PAD;
    case "bottom":
      return vh - rect.bottom - VIEWPORT_PAD;
    case "left":
      return rect.left - VIEWPORT_PAD;
    case "right":
      return vw - rect.right - VIEWPORT_PAD;
    default:
      return 0;
  }
}

function neededSpace(side: Side, tipW: number, tipH: number): number {
  return (side === "top" || side === "bottom" ? tipH : tipW) + GAP;
}

function coordsForSide(
  side: Side,
  rect: DOMRect,
  tipW: number,
  tipH: number,
): { top: number; left: number } {
  switch (side) {
    case "top":
      return {
        top: rect.top - tipH - GAP,
        left: rect.left + rect.width / 2 - tipW / 2,
      };
    case "bottom":
      return {
        top: rect.bottom + GAP,
        left: rect.left + rect.width / 2 - tipW / 2,
      };
    case "left":
      return {
        top: rect.top + rect.height / 2 - tipH / 2,
        left: rect.left - tipW - GAP,
      };
    case "right":
      return {
        top: rect.top + rect.height / 2 - tipH / 2,
        left: rect.right + GAP,
      };
    default:
      return { top: 0, left: 0 };
  }
}

function clampToViewport(
  top: number,
  left: number,
  tipW: number,
  tipH: number,
  vw: number,
  vh: number,
): { top: number; left: number } {
  return {
    top: Math.max(VIEWPORT_PAD, Math.min(top, vh - tipH - VIEWPORT_PAD)),
    left: Math.max(VIEWPORT_PAD, Math.min(left, vw - tipW - VIEWPORT_PAD)),
  };
}

export function Tooltip({
  content,
  children,
  side: preferredSide = "top",
  className,
}: TooltipProps) {
  const id = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(
    null,
  );

  useEffect(() => setMounted(true), []);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const tooltip = tooltipRef.current;
    if (!trigger || !tooltip) return;

    const rect = trigger.getBoundingClientRect();
    const tip = tooltip.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const tipW = tip.width;
    const tipH = tip.height;

    let side = preferredSide;
    const preferredSpace = spaceForSide(
      preferredSide,
      rect,
      vw,
      vh,
      tipW,
      tipH,
    );
    const preferredNeeded = neededSpace(preferredSide, tipW, tipH);

    if (preferredSpace < preferredNeeded) {
      const opposite = OPPOSITE[preferredSide];
      const oppositeSpace = spaceForSide(opposite, rect, vw, vh, tipW, tipH);
      const oppositeNeeded = neededSpace(opposite, tipW, tipH);
      if (oppositeSpace >= oppositeNeeded) {
        side = opposite;
      }
    }

    const raw = coordsForSide(side, rect, tipW, tipH);
    setPosition(clampToViewport(raw.top, raw.left, tipW, tipH, vw, vh));
  }, [preferredSide]);

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return;
    }
    updatePosition();
  }, [open, content, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onChange = () => updatePosition();
    window.addEventListener("scroll", onChange, true);
    window.addEventListener("resize", onChange);
    return () => {
      window.removeEventListener("scroll", onChange, true);
      window.removeEventListener("resize", onChange);
    };
  }, [open, updatePosition]);

  const show = open && mounted;

  return (
    <>
      <span
        ref={triggerRef}
        className={cn("relative flex w-fit max-w-full [&>*]:min-w-0", className)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocusCapture={() => setOpen(true)}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setOpen(false);
          }
        }}
      >
        {children}
      </span>
      {show &&
        createPortal(
          <span
            ref={tooltipRef}
            id={id}
            role="tooltip"
            style={{
              position: "fixed",
              top: position?.top ?? -9999,
              left: position?.left ?? -9999,
              zIndex: 9999,
              opacity: position ? 1 : 0,
            }}
            className={cn(
              "pointer-events-none w-max max-w-[min(240px,calc(100vw-16px))] rounded-lg bg-zinc-900 px-2.5 py-1.5 text-left text-xs font-normal leading-snug text-white shadow-lg",
              "dark:bg-zinc-100 dark:text-zinc-900",
            )}
          >
            {content}
          </span>,
          document.body,
        )}
    </>
  );
}
