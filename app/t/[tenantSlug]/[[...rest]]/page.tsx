import { notFound } from "next/navigation";
import {
  getTenantBySlug,
  enabledPublicModuleRoutes,
} from "@/lib/tenant-store";
import { isModuleId } from "@/lib/modules";
import {
  TenantPublicHome,
  ModulePublicContent,
} from "@/components/tenant-site/module-public-content";

type Props = {
  params: Promise<{ tenantSlug: string; rest?: string[] }>;
};

export default async function TenantSitePage({ params }: Props) {
  const { tenantSlug, rest } = await params;
  const tenant = getTenantBySlug(tenantSlug);
  if (!tenant) notFound();

  const segments = rest ?? [];
  if (segments.length > 1) notFound();
  const key = segments[0];

  const publicModules = enabledPublicModuleRoutes(tenant);

  if (!key) {
    return <TenantPublicHome tenant={tenant} moduleIds={publicModules} />;
  }

  if (!isModuleId(key) || !tenant.modules[key]) {
    notFound();
  }

  return <ModulePublicContent tenant={tenant} moduleId={key} />;
}
