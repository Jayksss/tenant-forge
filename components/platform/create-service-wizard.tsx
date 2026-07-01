"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { SERVICE_TYPE_OPTIONS, type ServiceTypeId } from "@/lib/service-types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

const STEPS = ["서비스 이름", "서비스 종류", "기본 정보", "생성"];

type FormState = {
  projectName: string;
  serviceType: ServiceTypeId | "";
  name: string;
  slug: string;
  description: string;
};

export function CreateServiceWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>({
    projectName: "",
    serviceType: "",
    name: "",
    slug: "",
    description: "",
  });

  function patch(partial: Partial<FormState>) {
    setForm((prev) => ({ ...prev, ...partial }));
  }

  function canNext(): boolean {
    if (step === 0) return form.projectName.trim().length > 0;
    if (step === 1) return form.serviceType !== "";
    if (step === 2) return form.name.trim().length > 0;
    return true;
  }

  async function handleCreate() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim() || form.projectName.trim(),
          slug: form.slug.trim() || undefined,
          tagline: form.description.trim() || undefined,
          serviceType: form.serviceType,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(err?.error ?? "생성에 실패했습니다.");
      }
      const data = (await res.json()) as { id: string };
      router.push(`/dashboard/tenants/${data.id}?new=1`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "생성에 실패했습니다.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <ol className="flex items-center gap-2">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                i < step
                  ? "bg-emerald-600 text-white"
                  : i === step
                    ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                    : "bg-zinc-200 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400",
              )}
            >
              {i < step ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span
              className={cn(
                "hidden text-xs font-medium sm:inline",
                i === step ? "text-zinc-900 dark:text-zinc-50" : "text-zinc-400",
              )}
            >
              {label}
            </span>
            {i < STEPS.length - 1 && (
              <span className="mx-1 h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            )}
          </li>
        ))}
      </ol>

      <Card>
        <CardHeader>
          <CardTitle>{STEPS[step]}</CardTitle>
          <CardDescription>
            {step === 0 && "프로젝트를 구분할 이름을 입력하세요."}
            {step === 1 && "만들 사이트 유형을 선택하세요."}
            {step === 2 && "공개될 서비스 정보를 입력하세요."}
            {step === 3 && "입력 내용을 확인하고 생성하세요."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 0 && (
            <div className="space-y-2">
              <Label htmlFor="projectName">서비스 이름</Label>
              <Input
                id="projectName"
                value={form.projectName}
                onChange={(e) => patch({ projectName: e.target.value })}
                placeholder="예: 우리 쇼핑몰"
                autoFocus
              />
            </div>
          )}

          {step === 1 && (
            <ul className="grid gap-2 sm:grid-cols-2">
              {SERVICE_TYPE_OPTIONS.map((opt) => (
                <li key={opt.id}>
                  <button
                    type="button"
                    onClick={() => patch({ serviceType: opt.id })}
                    className={cn(
                      "w-full rounded-xl border p-4 text-left transition-colors",
                      form.serviceType === opt.id
                        ? "border-emerald-500 bg-emerald-50/50 ring-1 ring-emerald-500 dark:bg-emerald-950/20"
                        : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700",
                    )}
                  >
                    <p className="text-sm font-medium">{opt.label}</p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                      {opt.description}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">서비스명</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => patch({ name: e.target.value })}
                  placeholder={form.projectName || "표시 이름"}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="slug">사이트 주소 이름</Label>
                <Input
                  id="slug"
                  value={form.slug}
                  onChange={(e) => patch({ slug: e.target.value })}
                  placeholder="my-shop"
                  className="font-mono"
                />
                <p className="text-xs text-zinc-500">
                  비워두면 자동으로 정해집니다. 영문 소문자·숫자·하이픈만 사용.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">설명</Label>
                <textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => patch({ description: e.target.value })}
                  rows={3}
                  placeholder="서비스에 대한 간단한 설명"
                  className="flex w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:focus-visible:ring-zinc-600"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <dl className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              <div className="grid grid-cols-3 gap-2 px-4 py-3 text-sm">
                <dt className="text-zinc-500">프로젝트</dt>
                <dd className="col-span-2 font-medium">{form.projectName}</dd>
              </div>
              <div className="grid grid-cols-3 gap-2 px-4 py-3 text-sm">
                <dt className="text-zinc-500">종류</dt>
                <dd className="col-span-2 font-medium">
                  {SERVICE_TYPE_OPTIONS.find((o) => o.id === form.serviceType)?.label}
                </dd>
              </div>
              <div className="grid grid-cols-3 gap-2 px-4 py-3 text-sm">
                <dt className="text-zinc-500">서비스명</dt>
                <dd className="col-span-2 font-medium">{form.name || form.projectName}</dd>
              </div>
              <div className="grid grid-cols-3 gap-2 px-4 py-3 text-sm">
                <dt className="text-zinc-500">주소 이름</dt>
                <dd className="col-span-2 font-mono text-xs">
                  {form.slug.trim() || "(자동 생성)"}
                </dd>
              </div>
              {form.description.trim() && (
                <div className="grid grid-cols-3 gap-2 px-4 py-3 text-sm">
                  <dt className="text-zinc-500">설명</dt>
                  <dd className="col-span-2">{form.description}</dd>
                </div>
              )}
            </dl>
          )}

          {error && (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between pt-2">
            <Tooltip content="이전 단계로 돌아갑니다.">
              <Button
                type="button"
                variant="ghost"
                disabled={step === 0 || submitting}
                onClick={() => setStep((s) => s - 1)}
              >
                <ChevronLeft className="size-4" />
                이전
              </Button>
            </Tooltip>
            {step < STEPS.length - 1 ? (
              <Tooltip content="입력을 확인하고 다음 단계로 넘어갑니다.">
                <Button
                  type="button"
                  variant="primary"
                  disabled={!canNext()}
                  onClick={() => {
                    if (step === 0 && !form.name) {
                      patch({ name: form.projectName });
                    }
                    setStep((s) => s + 1);
                  }}
                >
                  다음
                  <ChevronRight className="size-4" />
                </Button>
              </Tooltip>
            ) : (
              <Tooltip content="사이트를 만들고 관리 화면으로 이동합니다.">
                <Button
                  type="button"
                  variant="primary"
                  disabled={submitting}
                  onClick={handleCreate}
                >
                  {submitting ? "만드는 중…" : "사이트 만들기"}
                </Button>
              </Tooltip>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
