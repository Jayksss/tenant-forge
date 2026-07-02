import type { ModuleId } from "./modules";
import type { SitePlan } from "./site-plan";

export type TenantStatus = "draft" | "published";

export type Tenant = {
  id: string;
  slug: string;
  name: string;
  status: TenantStatus;
  primaryColor: string;
  tagline: string | null;
  modules: Record<ModuleId, boolean>;
  sitePlan: SitePlan;
  createdAt: string;
  updatedAt: string;
};

export type ForumPost = {
  id: string;
  tenantId: string;
  title: string;
  body: string;
  writerName: string | null;
  writerMemberEmail: string | null;
  createdAt: string;
};
