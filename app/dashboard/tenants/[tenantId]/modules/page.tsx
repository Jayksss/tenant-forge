import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import {
  MODULE_DESCRIPTIONS,
  MODULE_LABELS,
  MODULE_IDS,
  MODULE_REQUIRES,
} from "@/lib/modules";
import { saveTenantModules } from "../actions";
import { tenantFormResetKey } from "@/lib/form-reset-key";
import { SectionCard } from "@/components/ui/section-card";
import { SaveNotice } from "@/components/ui/save-notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { Tooltip } from "@/components/ui/tooltip";
import { TenantAccessSettings } from "@/components/dashboard/tenant-access-settings";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ saved?: string; accessSaved?: string }>;
};

export default async function TenantModulesPage({ params, searchParams }: Props) {
  const { tenantId } = await params;
  const { saved, accessSaved } = await searchParams;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  return (
    <>
    <SectionCard
      title="사이트 기능"
      description="게시판·예약·회원 등 사이트에 넣을 기능을 선택합니다."
    >
      <SaveNotice
        show={saved === "1"}
        message="기능 설정이 저장되었습니다."
        className="mb-4"
      />
      <SaveNotice
        show={accessSaved === "1"}
        message="비회원·회원 이용 방식이 저장되었습니다."
        className="mb-4"
      />
      <form
        key={tenantFormResetKey(tenant)}
        action={saveTenantModules}
        className="space-y-4"
      >
        <input type="hidden" name="tenantId" value={tenant.id} />
        <ul className="divide-y divide-border">
          {MODULE_IDS.map((id) => {
            const requires = MODULE_REQUIRES[id];
            return (
              <li
                key={id}
                className="flex flex-col gap-1 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium">{MODULE_LABELS[id]}</p>
                  <p className="text-xs text-muted-foreground">
                    {MODULE_DESCRIPTIONS[id]}
                  </p>
                  {requires?.length ? (
                    <p className="mt-1 text-xs text-warning">
                      함께 필요: {requires.map((r) => MODULE_LABELS[r]).join(", ")}
                    </p>
                  ) : null}
                </div>
                {id === "admin" ? (
                  <span className="text-sm text-muted-foreground">항상 사용</span>
                ) : (
                  <Tooltip
                    content={`${MODULE_LABELS[id]} 기능을 사이트에 ${tenant.modules[id] ? "유지" : "추가"}합니다.`}
                  >
                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name={id}
                        defaultChecked={tenant.modules[id]}
                        className="size-4 rounded border-border text-primary focus:ring-ring"
                      />
                      {tenant.modules[id] ? "사용 중" : "켜기"}
                    </label>
                  </Tooltip>
                )}
              </li>
            );
          })}
        </ul>
        <Tooltip content="선택한 기능을 사이트에 반영합니다.">
          <SubmitButton idleLabel="기능 저장" variant="primary" />
        </Tooltip>
      </form>
    </SectionCard>

    <TenantAccessSettings tenant={tenant} />
  </>
  );
}
