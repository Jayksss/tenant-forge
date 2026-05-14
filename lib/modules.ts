export const MODULE_IDS = [
  "forum",
  "members",
  "payments",
  "booking",
  "cms",
  "rbac",
  "notifications",
  "dataModel",
  "apiGen",
  "admin",
] as const;

export type ModuleId = (typeof MODULE_IDS)[number];

export function isModuleId(value: string): value is ModuleId {
  return (MODULE_IDS as readonly string[]).includes(value);
}

export const MODULE_LABELS: Record<ModuleId, string> = {
  forum: "게시판",
  members: "회원 / 로그인",
  payments: "결제",
  booking: "예약",
  cms: "콘텐츠 관리 (Headless CMS)",
  rbac: "권한 관리",
  notifications: "알림",
  dataModel: "데이터 모델 생성",
  apiGen: "API 자동 생성",
  admin: "관리자",
};

export const MODULE_DESCRIPTIONS: Record<ModuleId, string> = {
  forum: "게시글·댓글 (MVP 스텁)",
  members: "가입·세션·역할 (추후 Auth / Spring 연동)",
  payments: "결제·구독 연동 자리 (추후 PG)",
  booking: "예약·슬롯 (추후 캘린더)",
  cms: "타입·필드·미디어 (추후 스키마 편집기)",
  rbac: "역할·정책·리소스 단위 권한 (추후 정책 엔진)",
  notifications: "이메일·푸시·인앱 (추후 큐/웹훅)",
  dataModel: "엔티티·관계 정의 후 저장소 반영 (추후 마이그레이션)",
  apiGen: "모델·모듈 기반 REST/OpenAPI 스캐폴드",
  admin: "테넌트 관리·모듈 설정 화면",
};
