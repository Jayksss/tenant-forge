import Link from "next/link";

export function forumAdminListHref(tenantId: string, page = 1): string {
  const base = `/dashboard/tenants/${tenantId}/forum`;
  return page <= 1 ? base : `${base}?page=${page}`;
}

type Props = {
  tenantId: string;
  page: number;
  totalPages: number;
  total: number;
};

export function ForumAdminPagination({
  tenantId,
  page,
  totalPages,
  total,
}: Props) {
  if (totalPages <= 1) {
    return (
      <p className="text-center text-xs text-muted-foreground">
        전체 {total.toLocaleString("ko-KR")}건
      </p>
    );
  }

  const href = (p: number) => forumAdminListHref(tenantId, p);
  const windowSize = 5;
  let start = Math.max(1, page - Math.floor(windowSize / 2));
  const end = Math.min(totalPages, start + windowSize - 1);
  start = Math.max(1, end - windowSize + 1);
  const pages: number[] = [];
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <nav
      className="flex flex-wrap items-center justify-center gap-1.5 pt-2"
      aria-label="게시판 관리 페이지"
    >
      {page > 1 ? (
        <Link
          href={href(page - 1)}
          className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted/50"
        >
          이전
        </Link>
      ) : (
        <span className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground">이전</span>
      )}

      {pages.map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === page ? "page" : undefined}
          className={
            p === page
              ? "min-w-9 rounded-lg border border-primary bg-primary px-2 py-1.5 text-center text-sm font-semibold text-primary-foreground"
              : "min-w-9 rounded-lg border border-border px-2 py-1.5 text-center text-sm hover:bg-muted/50"
          }
        >
          {p}
        </Link>
      ))}

      {page < totalPages ? (
        <Link
          href={href(page + 1)}
          className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-muted/50"
        >
          다음
        </Link>
      ) : (
        <span className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground">다음</span>
      )}

      <p className="w-full text-center text-xs text-muted-foreground">
        전체 {total.toLocaleString("ko-KR")}건 · {page}/{totalPages}페이지 (페이지당 10건)
      </p>
    </nav>
  );
}
