"use client";

import { deleteTenantAction } from "@/app/dashboard/tenants/actions";
import { Tooltip } from "@/components/ui/tooltip";

type Props = {
  tenantId: string;
  /** 목록 행 등 좁은 UI */
  compact?: boolean;
};

export function DeleteTenantControl({ tenantId, compact }: Props) {
  return (
    <form
      action={deleteTenantAction}
      onSubmit={(e) => {
        if (
          !confirm(
            "이 사이트를 삭제할까요? 저장된 내용이 모두 지워지며 되돌릴 수 없습니다.",
          )
        ) {
          e.preventDefault();
        }
      }}
      className={compact ? "inline" : "block"}
    >
      <input type="hidden" name="tenantId" value={tenantId} />
      <Tooltip content="사이트와 설정·글 등 모든 데이터를 영구 삭제합니다.">
        <button
          type="submit"
          className={
            compact
              ? "rounded-md px-2 py-1 text-sm text-red-700 hover:bg-red-50 hover:underline dark:text-red-400 dark:hover:bg-red-950/40"
              : "rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-800 hover:bg-red-50 dark:border-red-900/50 dark:bg-zinc-900 dark:text-red-300 dark:hover:bg-red-950/30"
          }
        >
          사이트 삭제
        </button>
      </Tooltip>
    </form>
  );
}
