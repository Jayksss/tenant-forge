import Link from "next/link";
import { listTenants } from "@/lib/tenant-store";
import { ServiceCard } from "@/components/platform/service-card";
import { ServicesEmptyState } from "@/components/platform/services-empty-state";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const tenants = await listTenants();

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          내 사이트
        </h1>
        <Tooltip content="새 웹사이트·서비스를 처음부터 만듭니다.">
          <Button variant="primary" asChild>
            <Link href="/dashboard/services/new">새 사이트 만들기</Link>
          </Button>
        </Tooltip>
      </div>

      {tenants.length === 0 ? (
        <ServicesEmptyState />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {tenants.map((tenant) => (
            <ServiceCard key={tenant.id} tenant={tenant} />
          ))}
        </div>
      )}
    </div>
  );
}
