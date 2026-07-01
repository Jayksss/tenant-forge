import Link from "next/link";
import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { portalUrl, tenantPreviewUrl } from "@/lib/site-plan";
import { buildTenantHubTabs } from "@/lib/tenant-hub-tabs";
import { tenantStatusLabel } from "@/lib/tenant-status-labels";
import { Tooltip } from "@/components/ui/tooltip";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ new?: string }>;
};

export default async function TenantOverviewPage({
  params,
  searchParams,
}: Props) {
  const { tenantId } = await params;
  const { new: isNew } = await searchParams;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  const publicUrl = tenantPreviewUrl(tenant.slug, "", {
    preview: true,
    revision: tenant.updatedAt,
  });
  const tabs = buildTenantHubTabs(tenant.id, {
    forumEnabled: tenant.modules.forum,
    bookingEnabled: tenant.modules.booking,
  }).filter((t) => t.id !== "overview");

  return (
    <div className="space-y-6">
      {isNew === "1" ? (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
          서비스가 생성되었습니다. <strong>페이지·메뉴</strong> 또는{" "}
          <strong>화면 꾸미기</strong>에서 홈 화면을 꾸민 뒤{" "}
          <strong>공개 설정</strong>에서 공개로 전환하세요.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase text-zinc-500">공개 상태</p>
          <p className="mt-1 text-lg font-semibold">{tenantStatusLabel(tenant.status)}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-xs font-medium uppercase text-zinc-500">임시 주소</p>
          <p className="mt-1 truncate font-mono text-sm">/t/{tenant.slug}</p>
          <p className="mt-1 text-xs text-zinc-500">개발·편집 중 확인용 주소입니다.</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 sm:col-span-2">
          <p className="text-xs font-medium uppercase text-zinc-500">실제 사이트 주소</p>
          <p className="mt-1 truncate font-mono text-sm text-emerald-800 dark:text-emerald-300">
            {portalUrl(tenant.slug, "", tenant.status === "draft")}
          </p>
        </div>
      </div>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-lg font-semibold">빠른 이동</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {tabs.map((tab) => (
            <li key={tab.id}>
              <Link
                href={tab.href}
                className="flex rounded-lg border border-zinc-200 px-4 py-3 text-sm font-medium hover:border-emerald-300 hover:bg-emerald-50/50 dark:border-zinc-700 dark:hover:border-emerald-800 dark:hover:bg-emerald-950/20"
              >
                {tab.label} →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">홈 미리보기</h2>
          <Tooltip content="방문자에게 보일 홈 화면을 바로 편집합니다.">
            <Link
              href={`/dashboard/tenants/${tenant.id}/editor`}
              className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
            >
              화면 꾸미기 →
            </Link>
          </Tooltip>
        </div>
        <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
          <iframe
            title="홈 미리보기"
            src={publicUrl}
            className="h-[min(420px,55vh)] w-full bg-white dark:bg-zinc-950"
          />
        </div>
      </section>
    </div>
  );
}
