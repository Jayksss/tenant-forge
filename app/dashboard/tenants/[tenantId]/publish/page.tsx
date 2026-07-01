import { notFound } from "next/navigation";

import { getTenantById } from "@/lib/tenant-store";

import { saveTenantProfile } from "../actions";

import { Tooltip } from "@/components/ui/tooltip";



export const dynamic = "force-dynamic";



type Props = { params: Promise<{ tenantId: string }> };



export default async function TenantPublishPage({ params }: Props) {

  const { tenantId } = await params;

  const tenant = await getTenantById(tenantId);

  if (!tenant) notFound();



  return (

    <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">

      <h2 className="text-lg font-semibold">이름 · 디자인 · 공개</h2>

      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">

        사이트 이름·색·공개 여부를 정합니다. 공개로 바꾸면 일반 방문자도 볼 수

        있습니다.

      </p>

      <form action={saveTenantProfile} className="mt-6 grid gap-4 sm:grid-cols-2">

        <input type="hidden" name="tenantId" value={tenant.id} />

        <label className="block space-y-1 sm:col-span-2">

          <span className="text-sm font-medium">사이트 이름</span>

          <input

            name="name"

            defaultValue={tenant.name}

            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"

          />

        </label>

        <label className="block space-y-1">

          <span className="text-sm font-medium">공개 여부</span>

          <select

            name="status"

            defaultValue={tenant.status}

            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"

            title="준비 중: 관리자만 볼 수 있음 · 공개 중: 누구나 방문 가능"

          >

            <option value="draft">준비 중 (비공개)</option>

            <option value="published">공개 중</option>

          </select>

        </label>

        <label className="block space-y-1">

          <span className="text-sm font-medium">대표 색</span>

          <input

            name="primaryColor"

            type="color"

            defaultValue={tenant.primaryColor}

            className="h-10 w-full cursor-pointer rounded-lg border border-zinc-300 dark:border-zinc-700"

            title="버튼·강조 색으로 쓰입니다."

          />

        </label>

        <label className="block space-y-1 sm:col-span-2">

          <span className="text-sm font-medium">한 줄 소개</span>

          <input

            name="tagline"

            defaultValue={tenant.tagline ?? ""}

            placeholder="예: 우리 동네 맛집"

            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"

          />

        </label>

        <Tooltip content="이름·공개 여부·색·소개를 저장합니다." className="w-full sm:col-span-2">

          <button

            type="submit"

            className="w-full rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900 sm:w-auto"

          >

            공개 설정 저장

          </button>

        </Tooltip>

      </form>

    </section>

  );

}

