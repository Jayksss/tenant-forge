export type TenantHubTab = {
  id: string;
  label: string;
  /** 탭에 마우스를 올렸을 때 설명 */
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
      id: "plan",
      label: "페이지·메뉴",
      hint: "홈 문구, 상단 메뉴, 추가 페이지를 설정합니다.",
      href: `${base}/site-plan`,
      match: (p) => p.startsWith(`${base}/site-plan`),
    },
    {
      id: "editor",
      label: "화면 꾸미기",
      hint: "홈 화면 순서·이미지·글을 끌어서 편집합니다.",
      href: `${base}/editor`,
      match: (p) => p.startsWith(`${base}/editor`),
    },
    {
      id: "preview",
      label: "미리보기",
      hint: "방문자에게 보일 화면을 페이지별로 확인합니다.",
      href: `${base}/preview`,
      match: (p) => p.startsWith(`${base}/preview`),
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
      label: "공개 설정",
      hint: "이름·색·공개 여부를 정하고 사이트를 공개합니다.",
      href: `${base}/publish`,
      match: (p) => p.startsWith(`${base}/publish`),
    },
  ];

  if (opts?.forumEnabled) {
    tabs.splice(5, 0, {
      id: "forum",
      label: "게시판",
      hint: "방문자에게 보이는 게시판 글을 작성·삭제합니다.",
      href: `${base}/forum`,
      match: (p) => p.startsWith(`${base}/forum`),
    });
  }

  if (opts?.bookingEnabled) {
    const insertAt = opts?.forumEnabled ? 6 : 5;
    tabs.splice(insertAt, 0, {
      id: "booking",
      label: "예약 일정",
      hint: "영업시간·시간 간격·팀 수를 설정하고 예약을 확인합니다.",
      href: `${base}/booking`,
      match: (p) => p.startsWith(`${base}/booking`),
    });
  }

  return tabs;
}
