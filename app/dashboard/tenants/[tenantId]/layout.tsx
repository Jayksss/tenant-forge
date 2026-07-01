import Link from "next/link";
import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { DeleteTenantControl } from "@/components/delete-tenant-control";
import { TenantHubNav } from "@/components/dashboard/tenant-hub-nav";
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
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/dashboard/sites"
            className="text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          >
            ← 내 사이트
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">
            {tenant.name}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            사이트 주소:{" "}
            <span className="font-mono">{tenant.slug}</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tooltip content="새 창에서 방문자 화면을 엽니다. 준비 중이면 관리자만 볼 수 있습니다.">
            <Link
              href={`/t/${tenant.slug}?tfPreview=1`}
              className="rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
              target="_blank"
            >
              사이트 열기
            </Link>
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
