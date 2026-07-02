import { Globe, LayoutDashboard, Settings } from "lucide-react";

export type PlatformNavItem = {
  href: string;
  label: string;
  hint: string;
  icon: typeof LayoutDashboard;
  exact: boolean;
};

export const PLATFORM_NAV_ITEMS: PlatformNavItem[] = [
  {
    href: "/dashboard",
    label: "내 사이트",
    hint: "만든 사이트 목록을 보고 관리합니다.",
    icon: Globe,
    exact: true,
  },
  {
    href: "/dashboard/settings",
    label: "계정",
    hint: "로그인 계정 정보를 확인합니다.",
    icon: Settings,
    exact: false,
  },
];
