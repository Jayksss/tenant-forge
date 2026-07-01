import Link from "next/link";
import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { buildPreviewSitemap, portalUrl } from "@/lib/site-plan";
import { FullSitePreview } from "@/components/dashboard/full-site-preview";
import { Tooltip } from "@/components/ui/tooltip";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ new?: string }>;
};

export default async function TenantPreviewConsolePage({
  params,
  searchParams,
}: Props) {
  const { tenantId } = await params;
  const { new: isNew } = await searchParams;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  const sitemap = buildPreviewSitemap(tenant, tenant.sitePlan);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">사이트 미리보기</h2>
          {isNew === "1" && (
            <p className="mt-3 max-w-xl rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
              페이지 목록에서 각 화면을 확인한 뒤, 실제 주소로 보기로 공개
              화면을 점검하세요.
            </p>
          )}
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            홈 편집은 <strong>화면 꾸미기</strong> 탭, 메뉴·추가 페이지는{" "}
            <strong>페이지·메뉴</strong> 탭에서 수정하세요.
          </p>
        </div>
        <Tooltip content="공개 후 사용할 실제 주소를 새 탭에서 엽니다.">
          <a
            href={portalUrl(tenant.slug, "", true)}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-500"
          >
            실제 주소 열기
          </a>
        </Tooltip>
      </header>

      {sitemap.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500">
          미리볼 페이지가 없습니다.{" "}
          <Link
            href={`/dashboard/tenants/${tenant.id}/site-plan`}
            className="text-emerald-700 hover:underline"
          >
            페이지·메뉴
          </Link>
          과 기능 설정을 확인하세요.
        </p>
      ) : (
        <FullSitePreview
          tenantId={tenant.id}
          tenantSlug={tenant.slug}
          tenantName={tenant.name}
          status={tenant.status}
          sitemap={sitemap}
          revision={tenant.updatedAt}
        />
      )}
    </div>
  );
}
