import { sanitizeText, isValidTenantSlug } from "@/lib/validation/sanitize";

export type ForumPostInput = {
  tenantSlug: string;
  title: string;
  body: string;
  writerName: string;
};

export type ValidationResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

const MAX_TITLE = 300;
const MAX_BODY = 50_000;
const MAX_WRITER = 100;

export function validateForumPostInput(
  raw: Partial<ForumPostInput>,
  opts?: { requireWriterName?: boolean },
): ValidationResult<ForumPostInput> {
  const tenantSlug = sanitizeText(String(raw.tenantSlug ?? ""), 64);
  if (!isValidTenantSlug(tenantSlug)) {
    return { ok: false, error: "잘못된 사이트입니다." };
  }

  const title = sanitizeText(String(raw.title ?? ""), MAX_TITLE);
  if (!title) {
    return { ok: false, error: "제목을 입력해 주세요." };
  }

  const body = sanitizeText(String(raw.body ?? ""), MAX_BODY);
  if (!body) {
    return { ok: false, error: "내용을 입력해 주세요." };
  }

  const writerName = sanitizeText(String(raw.writerName ?? ""), MAX_WRITER);
  if (opts?.requireWriterName && !writerName) {
    return { ok: false, error: "이름을 입력해 주세요." };
  }

  return {
    ok: true,
    value: { tenantSlug, title, body, writerName },
  };
}
