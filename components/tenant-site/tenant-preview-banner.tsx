"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

type Props = {
  tenantId: string;
  tenantSlug: string;
};

export function TenantPreviewBanner({ tenantId, tenantSlug }: Props) {
  const sp = useSearchParams();
  if (sp.get("tfPreview") !== "1") return null;

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-100">
      <span className="font-medium">운영자 미리보기</span>
      <span className="mx-2 hidden text-amber-700/80 sm:inline dark:text-amber-200/80">
        일반 방문자에게는 보이지 않게 배포 시 이 배너를 끄면 됩니다.
      </span>
      <Link
        href={`/dashboard/tenants/${tenantId}/preview`}
        className="ml-1 font-medium text-amber-900 underline-offset-2 hover:underline dark:text-amber-50"
      >
        미리보기 콘솔
      </Link>
      <span className="mx-2 text-amber-600 dark:text-amber-300">·</span>
      <Link
        href={`/t/${tenantSlug}`}
        className="font-medium text-amber-900 underline-offset-2 hover:underline dark:text-amber-50"
      >
        배너 없이 보기
      </Link>
    </div>
  );
}
