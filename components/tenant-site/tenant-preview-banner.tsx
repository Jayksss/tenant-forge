"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { TenantStatus } from "@/lib/tenant-types";
import { Tooltip } from "@/components/ui/tooltip";

type Props = {
  tenantId: string;
  tenantSlug: string;
  status: TenantStatus;
};

export function TenantPreviewBanner({ tenantId, tenantSlug, status }: Props) {
  const sp = useSearchParams();
  const isPreview = sp.get("tfPreview") === "1";

  if (!isPreview && status === "published") return null;

  return (
    <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-100">
      {status === "draft" ? (
        <>
          <span className="font-medium">준비 중</span>
          <span className="mx-2 hidden sm:inline">
            — 공개하기 전에는 일반 방문자에게 보이지 않습니다.
          </span>
        </>
      ) : (
        <span className="font-medium">관리자 미리보기</span>
      )}
      {isPreview ? (
        <>
          <span className="mx-2 text-amber-600 dark:text-amber-300">·</span>
          <Tooltip content="미리보기 화면으로 돌아갑니다.">
            <Link
              href={`/dashboard/tenants/${tenantId}/preview`}
              className="font-medium underline-offset-2 hover:underline"
            >
              미리보기 관리
            </Link>
          </Tooltip>
          <span className="mx-2 text-amber-600 dark:text-amber-300">·</span>
          <Tooltip content="이 안내 줄 없이 방문자와 같은 화면만 봅니다.">
            <Link
              href={`/t/${tenantSlug}`}
              className="font-medium underline-offset-2 hover:underline"
            >
              안내 없이 보기
            </Link>
          </Tooltip>
        </>
      ) : (
        <span className="ml-2">
          <Tooltip content="준비 중인 사이트도 관리자는 미리 볼 수 있습니다.">
            <Link
              href={`/t/${tenantSlug}?tfPreview=1`}
              className="font-medium underline-offset-2 hover:underline"
            >
              관리자로 미리보기
            </Link>
          </Tooltip>
        </span>
      )}
    </div>
  );
}
