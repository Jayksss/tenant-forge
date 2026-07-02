import {
  saveSitePlanAction,
  addCustomPageAction,
  removeCustomPageAction,
} from "@/app/dashboard/tenants/[tenantId]/site-plan/actions";
import { sitePagePathInputProps } from "@/lib/tenant-slug";
import { tenantFormResetKey } from "@/lib/form-reset-key";
import type { SitePage } from "@/lib/site-plan";
import type { Tenant } from "@/lib/tenant-types";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip } from "@/components/ui/tooltip";

type Props = {
  tenant: Tenant;
  customPages: SitePage[];
};

export function SiteCustomPagesPanel({ tenant, customPages }: Props) {
  return (
    <>
      {customPages.length > 0 && (
        <SectionCard
          title="추가 페이지"
          description="회사 소개 등 직접 만든 페이지의 메뉴 이름·주소·본문을 수정합니다."
        >
          <form
            key={tenantFormResetKey(tenant)}
            action={saveSitePlanAction}
            className="space-y-6"
          >
            <input type="hidden" name="tenantId" value={tenant.id} />
            {customPages.map((p) => (
              <article
                key={p.id}
                className="space-y-4 rounded-lg border border-border bg-card-muted/40 p-4"
              >
                <FormField
                  label={<span className="text-xs text-muted-foreground">메뉴 이름</span>}
                >
                  <Input name={`label_${p.id}`} defaultValue={p.label} />
                </FormField>
                <FormField
                  label={
                    <span className="text-xs text-muted-foreground">
                      페이지 주소 (영문·하이픈)
                    </span>
                  }
                >
                  <Input
                    name={`path_${p.id}`}
                    defaultValue={p.path}
                    {...sitePagePathInputProps}
                    className="font-mono"
                  />
                </FormField>
                <FormField
                  label={
                    <span className="text-xs text-muted-foreground">
                      상단 이미지 주소 (선택)
                    </span>
                  }
                >
                  <Input
                    name={`imageUrl_${p.id}`}
                    type="url"
                    defaultValue={p.imageUrl ?? ""}
                    placeholder="https://example.com/photo.jpg"
                  />
                </FormField>
                <FormField
                  label={<span className="text-xs text-muted-foreground">본문</span>}
                >
                  <Textarea
                    name={`body_${p.id}`}
                    rows={4}
                    defaultValue={p.customBody ?? ""}
                  />
                </FormField>
                <label className="inline-flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name={`nav_${p.id}`}
                    defaultChecked={p.inNav}
                    className="size-4 rounded border-border text-primary focus:ring-ring"
                  />
                  상단 메뉴에 표시
                </label>
              </article>
            ))}
            <div className="flex justify-end">
              <Tooltip content="추가 페이지 내용을 저장합니다.">
                <SubmitButton idleLabel="페이지 저장" variant="primary" />
              </Tooltip>
            </div>
          </form>
        </SectionCard>
      )}

      <SectionCard
        variant="dashed"
        title="새 페이지 추가"
        description="회사 소개, 이용 안내 등 새 메뉴 페이지를 만듭니다."
      >
        <form action={addCustomPageAction} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="tenantId" value={tenant.id} />
          <FormField label="메뉴 이름">
            <Input name="label" required placeholder="예: 회사 소개" />
          </FormField>
          <FormField label="페이지 주소">
            <Input
              name="path"
              required
              placeholder="about"
              {...sitePagePathInputProps}
              className="font-mono"
            />
          </FormField>
          <FormField label="상단 이미지 주소 (선택)" className="sm:col-span-2">
            <Input
              name="imageUrl"
              type="url"
              placeholder="https://example.com/photo.jpg"
            />
          </FormField>
          <FormField label="본문" className="sm:col-span-2">
            <Textarea name="body" rows={4} />
          </FormField>
          <div className="flex justify-end sm:col-span-2">
            <Tooltip content="입력한 내용으로 새 페이지를 추가합니다.">
              <Button type="submit" variant="secondary">
                페이지 추가
              </Button>
            </Tooltip>
          </div>
        </form>

        {customPages.length > 0 && (
          <ul className="mt-6 space-y-2 border-t border-border pt-4">
            {customPages.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between rounded-lg bg-card px-3 py-2 text-sm"
              >
                <span>{p.label}</span>
                <form action={removeCustomPageAction}>
                  <input type="hidden" name="tenantId" value={tenant.id} />
                  <input type="hidden" name="pageId" value={p.id} />
                  <Tooltip content="이 페이지와 메뉴 항목을 삭제합니다.">
                    <Button type="submit" variant="ghost" size="sm" className="text-destructive">
                      삭제
                    </Button>
                  </Tooltip>
                </form>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
    </>
  );
}
