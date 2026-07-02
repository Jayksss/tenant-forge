import Link from "next/link";
import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { navPages, portalUrl } from "@/lib/site-plan";
import { MODULE_LABELS } from "@/lib/modules";
import { SiteVisualEditor } from "@/components/dashboard/site-visual-editor";
import { SiteCustomPagesPanel } from "@/components/dashboard/site-custom-pages-panel";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { SaveNotice } from "@/components/ui/save-notice";
import { Tooltip } from "@/components/ui/tooltip";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ new?: string; saved?: string }>;
};

export default async function TenantDesignPage({ params, searchParams }: Props) {
  const { tenantId } = await params;
  const { new: isNew, saved } = await searchParams;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  const plan = tenant.sitePlan;
  const navigation = navPages(plan, tenant);
  const modulePages = plan.pages.filter((p) => p.type === "module");

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <div>
          <h2 className="text-xl font-semibold text-foreground">사이트 편집</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            홈 화면 꾸미기와 메뉴·추가 페이지를 한 화면에서 관리합니다. 변경 후{" "}
            <strong className="font-medium text-foreground">미리보기</strong> 탭에서
            확인하세요.
          </p>
        </div>
        {isNew === "1" ? (
          <p className="rounded-lg border border-success/30 bg-success-muted px-4 py-3 text-sm text-foreground">
            사이트가 만들어졌습니다. 홈을 꾸민 뒤{" "}
            <strong>사이트 설정</strong>에서 공개로 전환하세요.
          </p>
        ) : null}
        <SaveNotice
          show={saved === "1"}
          message="페이지 내용이 저장되었습니다."
        />
        <div className="flex flex-wrap gap-2">
          <Tooltip content="페이지별로 방문자 화면을 확인합니다.">
            <Button variant="secondary" size="sm" asChild>
              <Link href={`/dashboard/tenants/${tenant.id}/preview`}>
                미리보기로 확인
              </Link>
            </Button>
          </Tooltip>
        </div>
      </header>

      <SectionCard
        title="홈 화면"
        description="영역 순서를 끌어 바꾸고, 글·슬라이드·이미지를 바로 수정합니다."
        variant="muted"
      >
        <SiteVisualEditor
          key={tenant.updatedAt}
          tenant={tenant}
          initialPlan={tenant.sitePlan}
        />
      </SectionCard>

      <SectionCard
        title="메뉴 (기능 페이지)"
        description="기능 켜기/끄기는 기능 탭에서 합니다. 여기서는 메뉴 구성을 확인합니다."
      >
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
          {modulePages.map((p) => (
            <li
              key={p.id}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
            >
              <span className="font-medium">
                {p.moduleId ? MODULE_LABELS[p.moduleId] : p.label}
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                /{p.path}
                {p.moduleId && !tenant.modules[p.moduleId] && (
                  <span className="ml-2 text-warning">(기능 꺼짐)</span>
                )}
              </span>
            </li>
          ))}
          {modulePages.length === 0 && (
            <li className="px-4 py-3 text-sm text-muted-foreground">
              켜진 기능이 없습니다.{" "}
              <Link
                href={`/dashboard/tenants/${tenant.id}/modules`}
                className="font-medium text-primary hover:underline"
              >
                기능 탭
              </Link>
              에서 필요한 항목을 켜세요.
            </li>
          )}
        </ul>
        {navigation.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            메뉴 순서: {navigation.map((p) => p.label).join(" · ")}
          </p>
        )}
      </SectionCard>

      <SiteCustomPagesPanel tenant={tenant} customPages={plan.pages.filter((p) => p.type === "custom")} />

      <SectionCard variant="muted" title="공개 주소">
        <p className="font-mono text-sm text-primary">
          {portalUrl(tenant.slug, "", tenant.status === "draft")}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          개발용 주소{" "}
          <code className="font-mono">{tenant.slug}.localhost:20600</code>
        </p>
      </SectionCard>
    </div>
  );
}
