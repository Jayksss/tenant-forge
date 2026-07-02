import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { saveTenantProfile } from "../actions";
import { tenantFormResetKey } from "@/lib/form-reset-key";
import { SectionCard } from "@/components/ui/section-card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { SaveNotice } from "@/components/ui/save-notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { Tooltip } from "@/components/ui/tooltip";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ saved?: string }>;
};

export default async function TenantPublishPage({ params, searchParams }: Props) {
  const { tenantId } = await params;
  const { saved } = await searchParams;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  return (
    <SectionCard
      title="사이트 설정"
      description="사이트 이름·색·공개 여부를 정합니다. 공개로 바꾸면 일반 방문자도 볼 수 있습니다."
    >
      <SaveNotice
        show={saved === "1"}
        message="설정이 저장되었습니다."
        className="mb-4"
      />
      <form
        key={tenantFormResetKey(tenant)}
        action={saveTenantProfile}
        className="grid gap-4 sm:grid-cols-2"
      >
        <input type="hidden" name="tenantId" value={tenant.id} />
        <FormField label="사이트 이름" className="sm:col-span-2">
          <Input name="name" defaultValue={tenant.name} />
        </FormField>
        <FormField label="공개 여부">
          <select
            name="status"
            defaultValue={tenant.status}
            className="flex h-10 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            title="준비 중: 관리자만 볼 수 있음 · 공개 중: 누구나 방문 가능"
          >
            <option value="draft">준비 중 (비공개)</option>
            <option value="published">공개 중</option>
          </select>
        </FormField>
        <FormField label="대표 색">
          <input
            name="primaryColor"
            type="color"
            defaultValue={tenant.primaryColor}
            className="h-10 w-full cursor-pointer rounded-lg border border-border bg-card"
            title="버튼·강조 색으로 쓰입니다."
          />
        </FormField>
        <FormField label="한 줄 소개" className="sm:col-span-2">
          <Input
            name="tagline"
            defaultValue={tenant.tagline ?? ""}
            placeholder="예: 우리 동네 맛집"
          />
        </FormField>
        <Tooltip content="이름·공개 여부·색·소개를 저장합니다." className="sm:col-span-2">
          <SubmitButton idleLabel="설정 저장" variant="primary" className="sm:w-auto" />
        </Tooltip>
      </form>
    </SectionCard>
  );
}
