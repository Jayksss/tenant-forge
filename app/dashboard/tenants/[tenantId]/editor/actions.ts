"use server";

import { revalidatePath } from "next/cache";
import {
  normalizeHomeBlocks,
  normalizeHomeCopy,
  parseHomeSlides,
  sanitizeImageUrl,
  type SitePlan,
} from "@/lib/site-plan";
import { getTenantById, updateSitePlan } from "@/lib/tenant-store";

function revalidateTenant(tenantId: string, slug: string) {
  revalidatePath(`/dashboard/tenants/${tenantId}`);
  revalidatePath(`/dashboard/tenants/${tenantId}/design`);
  revalidatePath(`/dashboard/tenants/${tenantId}/site-plan`);
  revalidatePath(`/dashboard/tenants/${tenantId}/editor`);
  revalidatePath(`/dashboard/tenants/${tenantId}/preview`);
  revalidatePath(`/dashboard/tenants/${tenantId}/publish`);
  revalidatePath(`/dashboard/tenants/${tenantId}/booking`);
  revalidatePath(`/t/${slug}`, "layout");
}

export async function saveSitePlanEditorAction(payload: {
  tenantId: string;
  home: SitePlan["home"];
  pages?: SitePlan["pages"];
}): Promise<{ ok: boolean; error?: string; updatedAt?: string }> {
  const tenant = await getTenantById(payload.tenantId);
  if (!tenant) return { ok: false, error: "테넌트를 찾을 수 없습니다." };

  const slides = parseHomeSlides(payload.home.slides).map((s) => ({
    id: s.id,
    url: sanitizeImageUrl(s.url) ?? s.url,
    caption: s.caption,
  }));

  const slidesBlockVisible = normalizeHomeBlocks(payload.home.blocks).some(
    (b) => b.id === "slides" && b.visible,
  );
  if (slidesBlockVisible && slides.length === 0) {
    return {
      ok: false,
      error: "슬라이드 영역이 켜져 있으면 유효한 이미지 URL을 1개 이상 추가하세요.",
    };
  }

  const normalizedHome = normalizeHomeCopy({
    ...payload.home,
    slides,
    blocks: normalizeHomeBlocks(payload.home.blocks),
  });

  const plan: SitePlan = {
    ...tenant.sitePlan,
    home: normalizedHome,
    ...(payload.pages ? { pages: payload.pages } : {}),
  };

  const updated = await updateSitePlan(payload.tenantId, plan);
  if (!updated) return { ok: false, error: "저장에 실패했습니다." };

  revalidateTenant(payload.tenantId, updated.slug);
  return { ok: true, updatedAt: updated.updatedAt };
}
