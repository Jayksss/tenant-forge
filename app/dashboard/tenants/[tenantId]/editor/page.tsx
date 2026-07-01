import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { SiteVisualEditor } from "@/components/dashboard/site-visual-editor";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ tenantId: string }> };

export default async function TenantVisualEditorPage({ params }: Props) {
  const { tenantId } = await params;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">화면 꾸미기</h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          홈 화면 영역 순서와 글·슬라이드를 바로 보며 수정합니다. 메뉴·추가
          페이지는 <strong>페이지·메뉴</strong> 탭에서 관리하세요.
        </p>
      </div>
      <SiteVisualEditor
        key={tenant.updatedAt}
        tenant={tenant}
        initialPlan={tenant.sitePlan}
      />
    </div>
  );
}
