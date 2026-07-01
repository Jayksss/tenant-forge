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
      className="flex gap-1 overflow-x-auto border-b border-zinc-200 dark:border-zinc-800"
      aria-label="사이트 관리"
    >
      {tabs.map((tab) => {
        const active = tab.match(pathname);
        return (
          <Tooltip key={tab.id} content={tab.hint} side="bottom" className="shrink-0">
            <Link
              href={tab.href}
              className={cn(
                "block border-b-2 px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "border-emerald-600 text-emerald-800 dark:border-emerald-500 dark:text-emerald-300"
                  : "border-transparent text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100",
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
