export type TenantHubTab = {
  id: string;
  label: string;
  hint: string;
  href: string;
  match: (path: string) => boolean;
};

export function buildTenantHubTabs(
  tenantId: string,
  opts?: { forumEnabled?: boolean; bookingEnabled?: boolean },
): TenantHubTab[] {
  const base = `/dashboard/tenants/${tenantId}`;
  const tabs: TenantHubTab[] = [
    {
      id: "overview",
      label: "개요",
      hint: "사이트 상태와 바로가기를 한눈에 봅니다.",
      href: base,
      match: (p) => p === base,
    },
    {
      id: "design",
      label: "사이트 편집",
      hint: "홈 화면·메뉴·추가 페이지를 한곳에서 편집합니다.",
      href: `${base}/design`,
      match: (p) =>
        p.startsWith(`${base}/design`) ||
        p.startsWith(`${base}/site-plan`) ||
        p.startsWith(`${base}/editor`),
    },
    {
      id: "preview",
      label: "미리보기",
      hint: "방문자에게 보일 화면을 페이지별로 확인합니다.",
      href: `${base}/preview`,
      match: (p) => p.startsWith(`${base}/preview`),
    },
    {
      id: "analytics",
      label: "접속 통계",
      hint: "방문자 수, 브라우저, PC·모바일 통계를 확인합니다.",
      href: `${base}/analytics`,
      match: (p) => p.startsWith(`${base}/analytics`),
    },
    {
      id: "modules",
      label: "기능",
      hint: "게시판·회원·예약 등 사이트에 넣을 기능을 선택합니다.",
      href: `${base}/modules`,
      match: (p) => p.startsWith(`${base}/modules`),
    },
    {
      id: "publish",
      label: "사이트 설정",
      hint: "이름·색·공개 여부를 정하고 사이트를 공개합니다.",
      href: `${base}/publish`,
      match: (p) => p.startsWith(`${base}/publish`),
    },
  ];

  if (opts?.forumEnabled) {
    tabs.splice(4, 0, {
      id: "forum",
      label: "게시판",
      hint: "방문자에게 보이는 게시판 글을 작성·삭제합니다.",
      href: `${base}/forum`,
      match: (p) => p.startsWith(`${base}/forum`),
    });
  }

  if (opts?.bookingEnabled) {
    const insertAt = opts?.forumEnabled ? 5 : 4;
    tabs.splice(insertAt, 0, {
      id: "booking",
      label: "예약",
      hint: "영업시간·막기 구간·예약 접수를 관리합니다.",
      href: `${base}/booking`,
      match: (p) => p.startsWith(`${base}/booking`),
    });
  }

  return tabs;
}
