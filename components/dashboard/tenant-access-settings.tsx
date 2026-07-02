import {
  forumPostModeLabel,
  getAccessSettings,
  guestMemberModeLabel,
} from "@/lib/access-settings";
import type { Tenant } from "@/lib/tenant-types";
import { saveTenantAccessSettings } from "@/app/dashboard/tenants/[tenantId]/access/actions";
import { SectionCard } from "@/components/ui/section-card";
import { SubmitButton } from "@/components/ui/submit-button";

type Props = {
  tenant: Tenant;
};

export function TenantAccessSettings({ tenant }: Props) {
  const access = getAccessSettings(tenant);

  return (
    <SectionCard
      title="비회원 · 회원 이용 방식"
      description="예약·게시판에서 비회원과 회원 중 누가 이용할 수 있는지 설정합니다."
      className="mt-8"
    >
      <form action={saveTenantAccessSettings} className="space-y-6">
        <input type="hidden" name="tenantId" value={tenant.id} />

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">예약</legend>
          <p className="text-xs text-muted-foreground">
            비회원만: 연락처로 예약·조회 · 회원만: 로그인 후 예약 · 둘 다: 두
            방식 모두 허용
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {(["guest", "members", "both"] as const).map((mode) => (
              <label
                key={mode}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5"
              >
                <input
                  type="radio"
                  name="bookingAccess"
                  value={mode}
                  defaultChecked={access.booking === mode}
                  className="size-4 border-border text-primary focus:ring-ring"
                />
                {guestMemberModeLabel(mode)}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">게시판 글 작성</legend>
          <p className="text-xs text-muted-foreground">
            방문자(비회원)·회원이 직접 글을 올릴 수 있는지 선택합니다. 관리자
            화면 작성은 항상 가능합니다.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            {(["admin", "guest", "members", "both"] as const).map((mode) => (
              <label
                key={mode}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm has-[:checked]:border-primary has-[:checked]:bg-primary/5"
              >
                <input
                  type="radio"
                  name="forumPostAccess"
                  value={mode}
                  defaultChecked={access.forumPost === mode}
                  className="size-4 border-border text-primary focus:ring-ring"
                />
                {forumPostModeLabel(mode)}
              </label>
            ))}
          </div>
        </fieldset>

        <SubmitButton idleLabel="이용 방식 저장" variant="primary" />
      </form>
    </SectionCard>
  );
}
