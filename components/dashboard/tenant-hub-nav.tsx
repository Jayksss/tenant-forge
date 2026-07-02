"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { buildTenantHubTabs } from "@/lib/tenant-hub-tabs";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export function TenantHubNav({
  tenantId,
  forumEnabled,
  bookingEnabled,
}: {
  tenantId: string;
  forumEnabled?: boolean;
  bookingEnabled?: boolean;
}) {
  const pathname = usePathname();
  const tabs = buildTenantHubTabs(tenantId, { forumEnabled, bookingEnabled });

  return (
    <nav
      className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-card-muted/50 p-1.5"
      aria-label="사이트 관리"
    >
      {tabs.map((tab) => {
        const active = tab.match(pathname);
        return (
          <Tooltip key={tab.id} content={tab.hint} side="bottom" className="shrink-0">
            <Link
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "block rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:bg-card hover:text-foreground",
              )}
            >
              {tab.label}
            </Link>
          </Tooltip>
        );
      })}
    </nav>
  );
}
