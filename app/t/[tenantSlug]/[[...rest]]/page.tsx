import { notFound } from "next/navigation";
import {
  getTenantBySlug,
  canViewPublicTenant,
} from "@/lib/tenant-store";
import { isModuleId } from "@/lib/modules";
import { findSitePage } from "@/lib/site-plan";
import {
  TenantPublicHome,
  ModulePublicContent,
} from "@/components/tenant-site/module-public-content";
import { ForumPublic } from "@/components/tenant-site/forum-public";
import { MembersPublic } from "@/components/tenant-site/members-public";
import { BookingPublic } from "@/components/tenant-site/booking-public";
import { getStoreBusinessHours } from "@/lib/booking";
import { CustomPageContent } from "@/components/tenant-site/custom-page";
import { TenantDraftGate } from "@/components/tenant-site/tenant-draft-gate";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = {
  params: Promise<{ tenantSlug: string; rest?: string[] }>;
  searchParams: Promise<{ tfPreview?: string }>;
};

export default async function TenantSitePage({ params, searchParams }: Props) {
  const { tenantSlug, rest } = await params;
  const sp = await searchParams;
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) notFound();

  const preview = sp.tfPreview === "1";
  if (!canViewPublicTenant(tenant, { preview })) {
    return <TenantDraftGate tenant={tenant} />;
  }

  const segments = rest ?? [];
  if (segments.length > 1) notFound();
  const key = segments[0];

  const plan = tenant.sitePlan;

  if (!key) {
    return <TenantPublicHome tenant={tenant} plan={plan} />;
  }

  const planned = findSitePage(plan, key);

  if (planned?.type === "custom") {
    return <CustomPageContent tenant={tenant} page={planned} />;
  }

  if (isModuleId(key) && tenant.modules[key]) {
    if (key === "forum") return <ForumPublic tenant={tenant} />;
    if (key === "members") return <MembersPublic tenant={tenant} />;
    if (key === "booking") {
      return (
        <BookingPublic
          tenant={tenant}
          settings={getStoreBusinessHours(tenant)}
        />
      );
    }
    return <ModulePublicContent tenant={tenant} moduleId={key} />;
  }

  notFound();
}
