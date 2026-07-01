import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import {
  MODULE_DESCRIPTIONS,
  MODULE_LABELS,
  MODULE_IDS,
  MODULE_REQUIRES,
} from "@/lib/modules";
import { saveTenantModules } from "../actions";
import { Tooltip } from "@/components/ui/tooltip";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ tenantId: string }> };

export default async function TenantModulesPage({ params }: Props) {
  const { tenantId } = await params;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-semibold">사이트 기능</h2>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        결제·예약·알림 등을 쓰려면 회원 기능이 함께 켜집니다.
      </p>
      <form action={saveTenantModules} className="mt-6 space-y-4">
        <input type="hidden" name="tenantId" value={tenant.id} />
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {MODULE_IDS.map((id) => {
            const requires = MODULE_REQUIRES[id];
            return (
              <li
                key={id}
                className="flex flex-col gap-1 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">{MODULE_LABELS[id]}</p>
                  <p className="text-xs text-zinc-500">{MODULE_DESCRIPTIONS[id]}</p>
                  {requires?.length ? (
                    <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                      함께 필요: {requires.map((r) => MODULE_LABELS[r]).join(", ")}
                    </p>
                  ) : null}
                </div>
                {id === "admin" ? (
                  <span className="text-sm text-zinc-500">항상 사용</span>
                ) : (
                  <Tooltip content={`${MODULE_LABELS[id]} 기능을 사이트에 ${tenant.modules[id] ? "유지" : "추가"}합니다.`}>
                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name={id}
                        defaultChecked={tenant.modules[id]}
                        className="size-4 rounded border-zinc-300"
                      />
                      사용
                    </label>
                  </Tooltip>
                )}
              </li>
            );
          })}
        </ul>
        <Tooltip content="선택한 기능을 저장합니다. 메뉴에 새 페이지가 생길 수 있습니다.">
          <button
            type="submit"
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            기능 설정 저장
          </button>
        </Tooltip>
      </form>
    </section>
  );
}
