import Link from "next/link";
import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { buildPreviewSitemap, portalUrl } from "@/lib/site-plan";
import { FullSitePreview } from "@/components/dashboard/full-site-preview";
import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/ui/section-card";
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
          <h2 className="text-xl font-semibold text-foreground">미리보기</h2>
          {isNew === "1" && (
            <p className="mt-3 max-w-xl rounded-lg border border-success/30 bg-success-muted px-3 py-2 text-sm">
              페이지 목록에서 각 화면을 확인한 뒤, 실제 주소로 열어 공개 화면을
              점검하세요.
            </p>
          )}
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            편집은{" "}
            <Link
              href={`/dashboard/tenants/${tenant.id}/design`}
              className="font-medium text-primary hover:underline"
            >
              사이트 편집
            </Link>
            탭에서, 기능은{" "}
            <Link
              href={`/dashboard/tenants/${tenant.id}/modules`}
              className="font-medium text-primary hover:underline"
            >
              기능
            </Link>
            탭에서 수정하세요.
          </p>
        </div>
        <Tooltip content="공개 후 사용할 실제 주소를 새 탭에서 엽니다.">
          <Button variant="primary" size="sm" asChild>
            <a
              href={portalUrl(tenant.slug, "", true)}
              target="_blank"
              rel="noreferrer"
            >
              실제 주소 열기
            </a>
          </Button>
        </Tooltip>
      </header>

      {sitemap.length === 0 ? (
        <SectionCard variant="dashed">
          <p className="text-center text-sm text-muted-foreground">
            미리볼 페이지가 없습니다.{" "}
            <Link
              href={`/dashboard/tenants/${tenant.id}/design`}
              className="font-medium text-primary hover:underline"
            >
              사이트 편집
            </Link>
            과 기능 설정을 확인하세요.
          </p>
        </SectionCard>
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
