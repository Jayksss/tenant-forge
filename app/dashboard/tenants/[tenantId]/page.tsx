import Link from "next/link";
import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import {
  MODULE_DESCRIPTIONS,
  MODULE_LABELS,
  MODULE_IDS,
} from "@/lib/modules";
import { saveTenantModules } from "./actions";
import { DeleteTenantControl } from "@/components/delete-tenant-control";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ tenantId: string }> };

export default async function TenantDetailPage({ params }: Props) {
  const { tenantId } = await params;
  const tenant = getTenantById(tenantId);
  if (!tenant) notFound();

  const previewUrl = `/dashboard/tenants/${tenant.id}/preview`;
  const publicUrl = `/t/${tenant.slug}`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/dashboard/tenants"
            className="text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          >
            ← 테넌트 목록
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">{tenant.name}</h1>
          <p className="mt-1 font-mono text-sm text-zinc-500">slug: {tenant.slug}</p>
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            공개 URL:{" "}
            <Link
              className="text-emerald-700 underline-offset-2 hover:underline dark:text-emerald-400"
              href={publicUrl}
            >
              /t/{tenant.slug}
            </Link>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={previewUrl}
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
          >
            사이트 미리보기
          </Link>
          <DeleteTenantControl tenantId={tenant.id} />
        </div>
      </div>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold">미리보기</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          생성 직후와 모듈 변경 후, 방문자에게 보이는 화면을 이곳에서 바로
          검증할 수 있습니다.
        </p>
        <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
          <iframe
            title="미리보기"
            src={`${publicUrl}?tfPreview=1`}
            className="h-[min(420px,55vh)] w-full bg-white dark:bg-zinc-950"
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link
            href={previewUrl}
            className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
          >
            전체 미리보기 콘솔 열기 →
          </Link>
          <Link
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-zinc-600 hover:underline dark:text-zinc-400"
          >
            공개 URL 새 탭
          </Link>
        </div>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold">모듈</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          체크 후 저장하면 테넌트 공개 메뉴와 경로가 바로 반영됩니다.
        </p>
        <form action={saveTenantModules} className="mt-6 space-y-4">
          <input type="hidden" name="tenantId" value={tenant.id} />
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {MODULE_IDS.map((id) => (
              <li
                key={id}
                className="flex flex-col gap-1 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">{MODULE_LABELS[id]}</p>
                  <p className="text-xs text-zinc-500">
                    {MODULE_DESCRIPTIONS[id]}
                  </p>
                </div>
                {id === "admin" ? (
                  <span className="text-sm text-zinc-500">항상 켜짐</span>
                ) : (
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name={id}
                      defaultChecked={tenant.modules[id]}
                      className="size-4 rounded border-zinc-300"
                    />
                    사용
                  </label>
                )}
              </li>
            ))}
          </ul>
          <button
            type="submit"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            모듈 저장
          </button>
        </form>
      </section>
    </div>
  );
}
