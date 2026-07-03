import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { ForumAdminSection } from "@/components/dashboard/forum-admin-section";
import { parseForumPage } from "@/lib/forum";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ page?: string }>;
};

export default async function TenantForumPage({ params, searchParams }: Props) {
  const { tenantId } = await params;
  const { page } = await searchParams;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  if (!tenant.modules.forum) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500">
        게시판 기능이 꺼져 있습니다.{" "}
        <a
          href={`/dashboard/tenants/${tenant.id}/modules`}
          className="text-emerald-700 hover:underline dark:text-emerald-400"
        >
          기능
        </a>
        탭에서 게시판을 켜세요.
      </p>
    );
  }

  return (
    <ForumAdminSection tenant={tenant} page={parseForumPage(page)} />
  );
}
