"use client";

import { useEffect, useState } from "react";
import type { HomeSlide } from "@/lib/site-plan";

type Props = {
  slides: HomeSlide[];
  intervalMs?: number;
};

export function HomeHeroSlider({ slides, intervalMs = 5000 }: Props) {
  const [index, setIndex] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (count <= 1 || intervalMs <= 0) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [count, intervalMs]);

  if (count === 0) return null;

  const current = slides[index];

  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-zinc-900 shadow-sm dark:border-zinc-800">
      <div className="relative aspect-[21/9] min-h-[200px] w-full sm:min-h-[280px]">
        {slides.map((slide, i) => (
          <img
            key={`${slide.url}-${i}`}
            src={slide.url}
            alt={slide.caption ?? `슬라이드 ${i + 1}`}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
        {current.caption ? (
          <p className="absolute bottom-4 left-4 right-4 text-sm font-medium text-white drop-shadow md:text-base">
            {current.caption}
          </p>
        ) : null}
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label="이전 슬라이드"
            onClick={() => setIndex((i) => (i - 1 + count) % count)}
            className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 px-2.5 py-2 text-white backdrop-blur hover:bg-black/60"
          >
            ‹
          </button>
          <button
            type="button"
            aria-label="다음 슬라이드"
            onClick={() => setIndex((i) => (i + 1) % count)}
            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/40 px-2.5 py-2 text-white backdrop-blur hover:bg-black/60"
          >
            ›
          </button>
          <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${i + 1}번 슬라이드`}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-6 bg-white" : "w-2 bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
