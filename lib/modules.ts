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
  members: "회원 · 로그인",
  payments: "결제",
  booking: "예약",
  cms: "추가 콘텐츠",
  rbac: "권한 관리",
  notifications: "알림",
  dataModel: "데이터 종류",
  apiGen: "외부 연동",
  admin: "관리 화면",
};

export const MODULE_DESCRIPTIONS: Record<ModuleId, string> = {
  forum: "방문자가 글을 읽고 쓸 수 있는 게시판",
  members: "회원 가입·로그인 (데모)",
  payments: "상품 결제·구독 (준비 중)",
  booking: "날짜·시간 예약",
  cms: "추가 페이지·콘텐츠 관리 (준비 중)",
  rbac: "역할별 접근 권한 (준비 중)",
  notifications: "이메일·앱 알림 (준비 중)",
  dataModel: "저장할 정보 종류 정의 (준비 중)",
  apiGen: "다른 프로그램과 연동 (준비 중)",
  admin: "이 관리 화면 (항상 사용)",
};

/** 켤 때 함께 켜지는 의존 모듈 */
export const MODULE_REQUIRES: Partial<Record<ModuleId, ModuleId[]>> = {
  payments: ["members"],
  booking: ["members"],
  rbac: ["members"],
  notifications: ["members"],
};

export function applyModuleDependencies(
  modules: Record<ModuleId, boolean>,
): Record<ModuleId, boolean> {
  const next = { ...modules };
  for (const [id, requires] of Object.entries(MODULE_REQUIRES) as [
    ModuleId,
    ModuleId[],
  ][]) {
    if (next[id] && requires) {
      for (const dep of requires) {
        next[dep] = true;
      }
    }
  }
  next.admin = true;
  return next;
}

export function missingModuleDependencies(
  modules: Record<ModuleId, boolean>,
): { module: ModuleId; requires: ModuleId[] }[] {
  const missing: { module: ModuleId; requires: ModuleId[] }[] = [];
  for (const [id, requires] of Object.entries(MODULE_REQUIRES) as [
    ModuleId,
    ModuleId[],
  ][]) {
    if (!modules[id] || !requires?.length) continue;
    const unmet = requires.filter((dep) => !modules[dep]);
    if (unmet.length) missing.push({ module: id, requires: unmet });
  }
  return missing;
}
