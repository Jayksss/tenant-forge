import type { ForumPost } from "./tenant-types";

export function forumWriterLabel(post: ForumPost): string {
  if (post.writerName?.trim()) return post.writerName.trim();
  if (post.writerMemberEmail?.trim()) return post.writerMemberEmail.trim();
  return "운영자";
}

export function forumWriterBadge(post: ForumPost): "admin" | "member" | "guest" | "legacy" {
  if (post.writerName === "관리자") return "admin";
  if (post.writerMemberEmail) return "member";
  if (post.writerName) return "guest";
  return "legacy";
}

export const FORUM_COMPOSE_ERROR_MESSAGES: Record<string, string> = {
  security: "요청이 차단되었습니다. 잠시 후 다시 시도해 주세요.",
  auth: "글 작성 권한이 없습니다. 로그인 상태와 이용 방식을 확인해 주세요.",
  validation: "제목·내용(및 이름)을 확인해 주세요.",
};
