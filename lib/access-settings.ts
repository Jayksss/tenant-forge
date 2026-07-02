import type { TenantMemberSession } from "./tenant-member-session";

export type GuestMemberMode = "guest" | "members" | "both";

/** 게시판 글 작성: 관리자만 / 비회원 / 회원 / 비회원+회원 */
export type ForumPostMode = "admin" | "guest" | "members" | "both";

export type SiteAccessSettings = {
  booking: GuestMemberMode;
  forumPost: ForumPostMode;
};

export const DEFAULT_ACCESS_SETTINGS: SiteAccessSettings = {
  booking: "both",
  forumPost: "admin",
};

export function normalizeAccessSettings(raw: unknown): SiteAccessSettings {
  const base = { ...DEFAULT_ACCESS_SETTINGS };
  if (!raw || typeof raw !== "object") return base;

  const booking = (raw as SiteAccessSettings).booking;
  if (booking === "guest" || booking === "members" || booking === "both") {
    base.booking = booking;
  }

  const forumPost = (raw as SiteAccessSettings).forumPost;
  if (
    forumPost === "admin" ||
    forumPost === "guest" ||
    forumPost === "members" ||
    forumPost === "both"
  ) {
    base.forumPost = forumPost;
  }

  return base;
}

export function getAccessSettings(tenant: {
  sitePlan: { access?: SiteAccessSettings };
}): SiteAccessSettings {
  return normalizeAccessSettings(tenant.sitePlan.access);
}

export function allowsGuestBooking(access: SiteAccessSettings): boolean {
  return access.booking === "guest" || access.booking === "both";
}

export function allowsMemberBooking(access: SiteAccessSettings): boolean {
  return access.booking === "members" || access.booking === "both";
}

export function canBookOnPortal(
  access: SiteAccessSettings,
  session: TenantMemberSession | null,
): boolean {
  if (allowsGuestBooking(access)) return true;
  return allowsMemberBooking(access) && session != null;
}

export function canLookupGuestBookings(access: SiteAccessSettings): boolean {
  return allowsGuestBooking(access);
}

export function canPostForumAsGuest(access: SiteAccessSettings): boolean {
  return access.forumPost === "guest" || access.forumPost === "both";
}

export function canPostForumAsMember(access: SiteAccessSettings): boolean {
  return access.forumPost === "members" || access.forumPost === "both";
}

export function canComposeForumPost(
  access: SiteAccessSettings,
  session: TenantMemberSession | null,
): boolean {
  if (canPostForumAsGuest(access)) return true;
  return canPostForumAsMember(access) && session != null;
}

export function guestMemberModeLabel(mode: GuestMemberMode): string {
  switch (mode) {
    case "guest":
      return "비회원만";
    case "members":
      return "회원만";
    case "both":
      return "비회원 + 회원";
  }
}

export function forumPostModeLabel(mode: ForumPostMode): string {
  switch (mode) {
    case "admin":
      return "관리자만";
    case "guest":
      return "비회원만";
    case "members":
      return "회원만";
    case "both":
      return "비회원 + 회원";
  }
}
