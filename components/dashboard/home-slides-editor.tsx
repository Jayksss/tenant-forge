"use client";

import { useMemo, useState } from "react";
import type { HomeSlide } from "@/lib/site-plan";
import { MAX_HOME_SLIDES } from "@/lib/site-plan";

type Props = {
  initialSlides: HomeSlide[];
};

function emptyRow(): HomeSlide {
  return { url: "", caption: "" };
}

export function HomeSlidesEditor({ initialSlides }: Props) {
  const [rows, setRows] = useState<HomeSlide[]>(() => {
    if (initialSlides.length >= 3) return [...initialSlides];
    const base = [...initialSlides];
    while (base.length < 3) base.push(emptyRow());
    return base;
  });

  const json = useMemo(() => {
    const slides = rows
      .map((r) => ({
        url: r.url.trim(),
        caption: r.caption?.trim() || undefined,
      }))
      .filter((r) => r.url.length > 0);
    return JSON.stringify(slides);
  }, [rows]);

  function updateRow(i: number, patch: Partial<HomeSlide>) {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }

  function addRow() {
    if (rows.length >= MAX_HOME_SLIDES) return;
    setRows((prev) => [...prev, emptyRow()]);
  }

  function removeRow(i: number) {
    setRows((prev) => {
      const next = prev.filter((_, idx) => idx !== i);
      while (next.length < 1) next.push(emptyRow());
      return next;
    });
  }

  return (
    <section className="space-y-4 rounded-lg border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-950/40">
      <input type="hidden" name="homeSlidesJson" value={json} readOnly />
      <div>
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          메인 슬라이드 이미지
        </h3>
        <p className="mt-1 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
          사진이 인터넷에 올라가 있다면 <strong>이미지 주소(URL)</strong>만
          붙여넣으면 됩니다. 1~{MAX_HOME_SLIDES}장까지 넣을 수 있고, 2장 이상이면
          메인 화면에서 자동으로 넘어갑니다.
        </p>
        <p className="mt-2 text-xs text-zinc-500">
          예: 카카오톡·인스타에 올린 사진 링크, 구글 드라이브 공유 링크(직접
          이미지 주소), 또는{" "}
          <code className="rounded bg-zinc-200 px-1 font-mono text-[10px] dark:bg-zinc-800">
            https://...
          </code>{" "}
          로 끝나는 주소
        </p>
      </div>

      <ul className="space-y-4">
        {rows.map((row, i) => (
          <li
            key={i}
            className="grid gap-3 rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-900 sm:grid-cols-[1fr_auto]"
          >
            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-500">
                이미지 {i + 1} 주소
              </label>
              <input
                type="url"
                value={row.url}
                onChange={(e) => updateRow(i, { url: e.target.value })}
                placeholder="https://example.com/photo.jpg"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
              />
              <label className="block text-xs font-medium text-zinc-500">
                설명 (선택, 슬라이드 위에 표시)
              </label>
              <input
                type="text"
                value={row.caption ?? ""}
                onChange={(e) => updateRow(i, { caption: e.target.value })}
                placeholder="예: 신메뉴 출시"
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
              />
            </div>
            <div className="flex flex-col items-center gap-2 sm:pt-6">
              <SlideThumb url={row.url} />
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeRow(i)}
                  className="text-xs text-red-700 hover:underline dark:text-red-400"
                >
                  삭제
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      {rows.length < MAX_HOME_SLIDES && (
        <button
          type="button"
          onClick={addRow}
          className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          + 슬라이드 추가
        </button>
      )}
    </section>
  );
}

function SlideThumb({ url }: { url: string }) {
  const [ok, setOk] = useState(false);
  const [failed, setFailed] = useState(false);
  const trimmed = url.trim();

  if (!trimmed) {
    return (
      <div className="flex h-20 w-28 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-100 text-[10px] text-zinc-400 dark:border-zinc-600 dark:bg-zinc-800">
        미리보기
      </div>
    );
  }

  if (failed) {
    return (
      <div className="flex h-20 w-28 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 p-1 text-center text-[10px] text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
        주소를 확인해 주세요
      </div>
    );
  }

  return (
    <img
      src={trimmed}
      alt=""
      onLoad={() => setOk(true)}
      onError={() => setFailed(true)}
      className={`h-20 w-28 rounded-lg border border-zinc-200 object-cover dark:border-zinc-700 ${ok ? "opacity-100" : "opacity-0"}`}
    />
  );
}
