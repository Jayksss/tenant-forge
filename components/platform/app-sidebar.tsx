"use client";



import Link from "next/link";

import { usePathname } from "next/navigation";

import { LayoutDashboard, Globe, Settings } from "lucide-react";

import { Tooltip } from "@/components/ui/tooltip";

import { cn } from "@/lib/utils";



const items = [

  {

    href: "/dashboard",

    label: "홈",

    hint: "만든 서비스를 카드로 빠르게 엽니다.",

    icon: LayoutDashboard,

    exact: true,

  },

  {

    href: "/dashboard/sites",

    label: "내 사이트",

    hint: "전체 사이트 목록과 상태를 표로 봅니다.",

    icon: Globe,

    exact: false,

  },

  {

    href: "/dashboard/settings",

    label: "설정",

    hint: "계정·앱 환경 설정 (준비 중).",

    icon: Settings,

    exact: false,

  },

];



export function AppSidebar() {

  const pathname = usePathname();



  return (

    <aside className="hidden w-56 shrink-0 border-r border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-950/50 md:flex md:flex-col">

      <div className="flex h-14 items-center border-b border-zinc-200 px-5 dark:border-zinc-800">

        <Link

          href="/dashboard"

          className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"

        >

          Tenant Forge

        </Link>

      </div>

      <nav className="flex flex-1 flex-col gap-1 p-3">

        {items.map(({ href, label, hint, icon: Icon, exact }) => {

          const active = exact

            ? pathname === href

            : pathname === href || pathname.startsWith(`${href}/`);

          return (

            <Tooltip key={href} content={hint} side="right" className="w-full">

              <Link

                href={href}

                className={cn(

                  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",

                  active

                    ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-50"

                    : "text-zinc-600 hover:bg-white/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900/60 dark:hover:text-zinc-50",

                )}

              >

                <Icon className="size-4 shrink-0 opacity-80" />

                {label}

              </Link>

            </Tooltip>

          );

        })}

      </nav>

    </aside>

  );

}

