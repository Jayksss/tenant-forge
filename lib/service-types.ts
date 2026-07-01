export type ServiceTypeId =
  | "website"
  | "shop"
  | "blog"
  | "community"
  | "booking"
  | "saas"
  | "admin"
  | "blank";

export type ServiceTypeOption = {
  id: ServiceTypeId;
  label: string;
  description: string;
};

export const SERVICE_TYPE_OPTIONS: ServiceTypeOption[] = [
  {
    id: "website",
    label: "일반 홈페이지",
    description: "소개·문의 중심의 기본 웹사이트",
  },
  {
    id: "shop",
    label: "쇼핑몰",
    description: "상품·결제·주문 흐름 (향후 모듈 연동)",
  },
  {
    id: "blog",
    label: "블로그",
    description: "콘텐츠·게시글 중심 사이트",
  },
  {
    id: "community",
    label: "커뮤니티",
    description: "게시판·회원 기능 중심",
  },
  {
    id: "booking",
    label: "예약 시스템",
    description: "예약·일정·알림 기능",
  },
  {
    id: "saas",
    label: "SaaS",
    description: "구독·대시보드·API 확장",
  },
  {
    id: "admin",
    label: "관리자 시스템",
    description: "운영·권한·내부 툴",
  },
  {
    id: "blank",
    label: "빈 프로젝트",
    description: "모듈을 직접 조합",
  },
];

export function getServiceTypeLabel(id: string): string {
  return SERVICE_TYPE_OPTIONS.find((o) => o.id === id)?.label ?? "서비스";
}
