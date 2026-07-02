import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { getTenantById } from "@/lib/tenant-store";
import { DeleteTenantControl } from "@/components/delete-tenant-control";
import { TenantHubNav } from "@/components/dashboard/tenant-hub-nav";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

export const dynamic = "force-dynamic";

type Props = {
  children: React.ReactNode;
  params: Promise<{ tenantId: string }>;
};

export default async function TenantHubLayout({ children, params }: Props) {
  const { tenantId } = await params;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/dashboard"
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            ← 내 사이트
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
            {tenant.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            사이트 주소{" "}
            <span className="font-mono text-foreground">{tenant.slug}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tooltip content="새 창에서 방문자 화면을 엽니다.">
            <Button variant="outline" size="sm" asChild>
              <Link
                href={`/t/${tenant.slug}?tfPreview=1`}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink className="size-3.5" aria-hidden />
                사이트 열기
              </Link>
            </Button>
          </Tooltip>
          <DeleteTenantControl tenantId={tenant.id} />
        </div>
      </header>

      <TenantHubNav
        tenantId={tenant.id}
        forumEnabled={tenant.modules.forum}
        bookingEnabled={tenant.modules.booking}
      />

      {children}
    </div>
  );
}
