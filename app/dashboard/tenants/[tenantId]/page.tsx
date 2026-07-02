import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, Palette, Puzzle, Settings2 } from "lucide-react";
import { getTenantById } from "@/lib/tenant-store";
import { portalUrl } from "@/lib/site-plan";
import { buildTenantHubTabs } from "@/lib/tenant-hub-tabs";
import { tenantStatusLabel } from "@/lib/tenant-status-labels";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ new?: string }>;
};

const QUICK_ICONS: Record<string, typeof Palette> = {
  design: Palette,
  preview: Eye,
  modules: Puzzle,
  publish: Settings2,
};

export default async function TenantOverviewPage({
  params,
  searchParams,
}: Props) {
  const { tenantId } = await params;
  const { new: isNew } = await searchParams;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  const tabs = buildTenantHubTabs(tenant.id, {
    forumEnabled: tenant.modules.forum,
    bookingEnabled: tenant.modules.booking,
  }).filter((t) => t.id !== "overview");

  return (
    <div className="space-y-6">
      {isNew === "1" ? (
        <p className="rounded-lg border border-success/30 bg-success-muted px-4 py-3 text-sm text-foreground">
          서비스가 생성되었습니다.{" "}
          <Link
            href={`/dashboard/tenants/${tenant.id}/design`}
            className="font-medium text-primary hover:underline"
          >
            사이트 편집
          </Link>
          에서 홈을 꾸민 뒤{" "}
          <Link
            href={`/dashboard/tenants/${tenant.id}/publish`}
            className="font-medium text-primary hover:underline"
          >
            사이트 설정
          </Link>
          에서 공개로 전환하세요.
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SectionCard className="!p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            공개 상태
          </p>
          <div className="mt-2 flex items-center gap-2">
            <Badge variant={tenant.status === "published" ? "success" : "warning"}>
              {tenantStatusLabel(tenant.status)}
            </Badge>
          </div>
        </SectionCard>
        <SectionCard className="!p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            임시 주소
          </p>
          <p className="mt-2 truncate font-mono text-sm">/t/{tenant.slug}</p>
        </SectionCard>
        <SectionCard className="!p-4 sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            실제 사이트 주소
          </p>
          <p className="mt-2 truncate font-mono text-sm text-primary">
            {portalUrl(tenant.slug, "", tenant.status === "draft")}
          </p>
        </SectionCard>
      </div>

      <SectionCard title="바로가기" description="자주 쓰는 작업으로 바로 이동합니다.">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tabs.map((tab) => {
            const Icon = QUICK_ICONS[tab.id] ?? Settings2;
            return (
              <li key={tab.id}>
                <Tooltip content={tab.hint}>
                  <Link
                    href={tab.href}
                    className="group flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-4 transition-colors hover:border-primary/40 hover:bg-success-muted/40"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary group-hover:bg-primary/15">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-foreground">
                        {tab.label}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                        {tab.hint}
                      </span>
                    </span>
                  </Link>
                </Tooltip>
              </li>
            );
          })}
        </ul>
      </SectionCard>

      <SectionCard
        title="다음 단계"
        description="편집 후 미리보기에서 확인하고, 준비되면 공개하세요."
        actions={
          <Tooltip content="방문자 화면을 페이지별로 확인합니다.">
            <Button variant="primary" size="sm" asChild>
              <Link href={`/dashboard/tenants/${tenant.id}/preview`}>
                미리보기 열기
              </Link>
            </Button>
          </Tooltip>
        }
      >
        <ol className="list-inside list-decimal space-y-2 text-sm text-muted-foreground">
          <li>
            <Link
              href={`/dashboard/tenants/${tenant.id}/design`}
              className="font-medium text-primary hover:underline"
            >
              사이트 편집
            </Link>
            에서 홈·메뉴·페이지를 꾸밉니다.
          </li>
          <li>
            <Link
              href={`/dashboard/tenants/${tenant.id}/modules`}
              className="font-medium text-primary hover:underline"
            >
              기능
            </Link>
            탭에서 게시판·예약 등을 켭니다.
          </li>
          <li>
            <Link
              href={`/dashboard/tenants/${tenant.id}/publish`}
              className="font-medium text-primary hover:underline"
            >
              사이트 설정
            </Link>
            에서 이름·색·공개 상태를 정합니다.
          </li>
        </ol>
      </SectionCard>
    </div>
  );
}
