"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Leaf } from "lucide-react";
import { Tooltip } from "@/components/ui/tooltip";
import { PLATFORM_NAV_ITEMS } from "@/lib/platform-nav";
import { cn } from "@/lib/utils";

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 border-r border-border bg-sidebar md:flex md:flex-col">
      <div className="flex h-14 items-center gap-2 border-b border-border px-5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <Leaf className="size-4" aria-hidden />
        </span>
        <Link
          href="/dashboard"
          className="text-sm font-semibold tracking-tight text-foreground"
        >
          Tenant Forge
        </Link>
      </div>
      <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="주요 메뉴">
        {PLATFORM_NAV_ITEMS.map(({ href, label, hint, icon: Icon, exact }) => {
          const active = exact
            ? pathname === href
            : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <Tooltip key={href} content={hint} side="right" className="w-full">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-active text-foreground shadow-sm ring-1 ring-border"
                    : "text-muted-foreground hover:bg-sidebar-active/70 hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                {label}
              </Link>
            </Tooltip>
          );
        })}
      </nav>
    </aside>
  );
}
