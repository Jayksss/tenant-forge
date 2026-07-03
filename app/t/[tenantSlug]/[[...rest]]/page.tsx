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
import { ForumPublic, ForumPublicDetail } from "@/components/tenant-site/forum-public";
import { parseForumPage } from "@/lib/forum";
import { MembersPublic } from "@/components/tenant-site/members-public";
import { BookingPublic } from "@/components/tenant-site/booking-public";
import {
  getStoreBusinessHours,
  listBookingsByMemberEmail,
} from "@/lib/booking";
import { getAccessSettings, allowsMemberBooking } from "@/lib/access-settings";
import { getPortalCsrfToken } from "@/lib/security/csrf";
import { getTenantMemberSession } from "@/lib/tenant-member-session";
import { CustomPageContent } from "@/components/tenant-site/custom-page";
import { TenantDraftGate } from "@/components/tenant-site/tenant-draft-gate";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Props = {
  params: Promise<{ tenantSlug: string; rest?: string[] }>;
  searchParams: Promise<{ tfPreview?: string; page?: string; error?: string }>;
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

  const plan = tenant.sitePlan;
  const segments = rest ?? [];
  if (segments.length > 2) notFound();

  if (segments.length === 0) {
    return <TenantPublicHome tenant={tenant} plan={plan} />;
  }

  const key = segments[0];

  if (segments.length === 2 && key === "forum" && tenant.modules.forum) {
    return <ForumPublicDetail tenant={tenant} postId={segments[1]} />;
  }

  if (segments.length > 1) notFound();

  const planned = findSitePage(plan, key);

  if (planned?.type === "custom") {
    return <CustomPageContent tenant={tenant} page={planned} />;
  }

  if (isModuleId(key) && tenant.modules[key]) {
    if (key === "forum") {
      return (
        <ForumPublic
          tenant={tenant}
          page={parseForumPage(sp.page)}
          error={sp.error}
        />
      );
    }
    if (key === "members") return <MembersPublic tenant={tenant} />;
    if (key === "booking") {
      const access = getAccessSettings(tenant);
      const memberSession = await getTenantMemberSession(tenant.slug);
      const csrfToken = await getPortalCsrfToken(tenant.slug);
      if (!csrfToken) {
        return (
          <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-6 text-sm text-amber-900">
            보안 토큰을 불러오지 못했습니다. 쿠키를 허용한 뒤 페이지를 새로고침해
            주세요.
          </p>
        );
      }
      const memberBookings =
        memberSession && allowsMemberBooking(access)
          ? await listBookingsByMemberEmail(tenant.id, memberSession.email)
          : [];
      return (
        <BookingPublic
          tenant={tenant}
          settings={getStoreBusinessHours(tenant)}
          access={access}
          memberSession={memberSession}
          memberBookings={memberBookings}
          csrfToken={csrfToken}
        />
      );
    }
    return <ModulePublicContent tenant={tenant} moduleId={key} />;
  }

  notFound();
}
