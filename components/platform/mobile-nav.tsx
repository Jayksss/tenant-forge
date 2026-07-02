"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Tooltip } from "@/components/ui/tooltip";
import { PLATFORM_NAV_ITEMS } from "@/lib/platform-nav";
import { cn } from "@/lib/utils";

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav
      className="flex border-t border-border bg-card md:hidden"
      aria-label="주요 메뉴"
    >
      {PLATFORM_NAV_ITEMS.map(({ href, label, hint, icon: Icon, exact }) => {
        const active = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Tooltip key={href} content={hint} side="top" className="flex flex-1">
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium",
                active ? "text-primary" : "text-muted-foreground",
              )}
            >
              <Icon className="size-5" aria-hidden />
              {label}
            </Link>
          </Tooltip>
        );
      })}
    </nav>
  );
}
