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



export function MobileNav() {

  const pathname = usePathname();



  return (

    <nav className="flex border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 md:hidden">

      {items.map(({ href, label, hint, icon: Icon, exact }) => {

        const active = exact

          ? pathname === href

          : pathname === href || pathname.startsWith(`${href}/`);

        return (

          <Tooltip key={href} content={hint} side="top" className="flex flex-1">

            <Link

              href={href}

              className={cn(

                "flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium",

                active ? "text-zinc-900 dark:text-zinc-50" : "text-zinc-500",

              )}

            >

              <Icon className="size-5" />

              {label}

            </Link>

          </Tooltip>

        );

      })}

    </nav>

  );

}

