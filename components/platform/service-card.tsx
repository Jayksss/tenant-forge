import Link from "next/link";
import { portalHost } from "@/lib/site-plan";
import { formatRelativeTime } from "@/lib/format-relative-time";
import type { Tenant } from "@/lib/tenant-types";
import { tenantStatusLabel, tenantStatusHint } from "@/lib/tenant-status-labels";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Props = {
  tenant: Tenant;
};

function StatusDot({ status }: { status: Tenant["status"] }) {
  const running = status === "published";
  return (
    <Tooltip content={tenantStatusHint(status)}>
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400">
        <span
          className={cn(
            "size-2 rounded-full",
            running
              ? "bg-emerald-500"
              : "bg-amber-400 animate-pulse",
          )}
        />
        {tenantStatusLabel(status)}
      </span>
    </Tooltip>
  );
}

export function ServiceCard({ tenant }: Props) {
  const domain = portalHost(tenant.slug);

  return (
    <Card className="flex flex-col transition-shadow hover:shadow-md">
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{tenant.name}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 space-y-3 text-sm">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
            사이트 주소
          </p>
          <p className="mt-0.5 font-mono text-xs text-zinc-700 dark:text-zinc-300">
            {domain}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
            최근 수정
          </p>
          <p className="mt-0.5 text-zinc-600 dark:text-zinc-400">
            {formatRelativeTime(tenant.updatedAt)}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-zinc-400">
            공개 상태
          </p>
          <div className="mt-1">
            <StatusDot status={tenant.status} />
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Tooltip content="페이지·기능·공개 설정 등을 관리합니다." className="w-full">
          <Button variant="outline" size="sm" className="w-full" asChild>
            <Link href={`/dashboard/tenants/${tenant.id}`}>관리</Link>
          </Button>
        </Tooltip>
      </CardFooter>
    </Card>
  );
}
