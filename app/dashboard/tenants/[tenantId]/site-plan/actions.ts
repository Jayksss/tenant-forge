"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { SitePlan, SitePage } from "@/lib/site-plan";
import { parseHomeSlides, sanitizeImageUrl } from "@/lib/site-plan";
import { getTenantById, updateSitePlan } from "@/lib/tenant-store";
import { sanitizeSitePagePath } from "@/lib/tenant-slug";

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

export async function saveSitePlanAction(formData: FormData): Promise<void> {
  const tenantId = String(formData.get("tenantId") ?? "");
  if (!tenantId) return;

  const tenant = await getTenantById(tenantId);
  if (!tenant) return;

  let homeSlides = tenant.sitePlan.home.slides;
  const slidesRaw = String(formData.get("homeSlidesJson") ?? "").trim();
  if (slidesRaw) {
    try {
      homeSlides = parseHomeSlides(JSON.parse(slidesRaw));
    } catch {
      /* keep previous slides */
    }
  }

  const headlineRaw = formData.get("headline");
  const subheadlineRaw = formData.get("subheadline");
  const introRaw = formData.get("intro");

  const plan: SitePlan = {
    ...tenant.sitePlan,
    version: 1,
    home: {
      headline:
        headlineRaw != null
          ? String(headlineRaw).trim()
          : tenant.sitePlan.home.headline,
      subheadline:
        subheadlineRaw != null
          ? String(subheadlineRaw).trim()
          : tenant.sitePlan.home.subheadline,
      intro:
        introRaw != null
          ? String(introRaw).trim()
          : tenant.sitePlan.home.intro,
      slides: homeSlides,
      blocks: tenant.sitePlan.home.blocks,
    },
    pages: tenant.sitePlan.pages.map((p) => {
      if (p.type !== "custom") return p;
      const imageRaw = String(formData.get(`imageUrl_${p.id}`) ?? "").trim();
      const rawPath = String(formData.get(`path_${p.id}`) ?? p.path).trim();
      const path = sanitizeSitePagePath(rawPath) ?? p.path;
      return {
        ...p,
        label: String(formData.get(`label_${p.id}`) ?? p.label).trim(),
        path,
        customBody: String(formData.get(`body_${p.id}`) ?? p.customBody ?? ""),
        imageUrl: imageRaw
          ? (sanitizeImageUrl(imageRaw) ?? undefined)
          : undefined,
        inNav: formData.get(`nav_${p.id}`) === "on",
      };
    }),
  };

  const updated = await updateSitePlan(tenantId, plan);
  if (!updated) return;

  revalidateTenant(tenantId, updated.slug);
  redirect(`/dashboard/tenants/${tenantId}/design?saved=1`);
}

export async function addCustomPageAction(formData: FormData): Promise<void> {
  const tenantId = String(formData.get("tenantId") ?? "");
  const label = String(formData.get("label") ?? "").trim();
  const pathRaw = String(formData.get("path") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  const imageRaw = String(formData.get("imageUrl") ?? "").trim();

  const path = sanitizeSitePagePath(pathRaw);
  if (!tenantId || !label || !path) return;

  const tenant = await getTenantById(tenantId);
  if (!tenant) return;

  if (tenant.sitePlan.pages.some((p) => p.path === path)) return;

  const page: SitePage = {
    id: `custom-${crypto.randomUUID().slice(0, 8)}`,
    type: "custom",
    label,
    path,
    customBody: body,
    imageUrl: imageRaw
      ? (sanitizeImageUrl(imageRaw) ?? undefined)
      : undefined,
    inNav: true,
    order: tenant.sitePlan.pages.length,
  };

  const plan: SitePlan = {
    ...tenant.sitePlan,
    pages: [...tenant.sitePlan.pages, page],
  };

  const updated = await updateSitePlan(tenantId, plan);
  if (!updated) return;

  revalidateTenant(tenantId, updated.slug);
}

export async function removeCustomPageAction(formData: FormData): Promise<void> {
  const tenantId = String(formData.get("tenantId") ?? "");
  const pageId = String(formData.get("pageId") ?? "");
  if (!tenantId || !pageId) return;

  const tenant = await getTenantById(tenantId);
  if (!tenant) return;

  const plan: SitePlan = {
    ...tenant.sitePlan,
    pages: tenant.sitePlan.pages.filter(
      (p) => !(p.type === "custom" && p.id === pageId),
    ),
  };

  const updated = await updateSitePlan(tenantId, plan);
  if (!updated) return;

  revalidateTenant(tenantId, updated.slug);
}

export async function goToFullPreviewAction(formData: FormData): Promise<void> {
  const tenantId = String(formData.get("tenantId") ?? "");
  if (!tenantId) return;
  redirect(`/dashboard/tenants/${tenantId}/preview`);
}
