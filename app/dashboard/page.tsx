import { listTenants } from "@/lib/tenant-store";
import { SitesDashboard } from "@/components/platform/sites-dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const tenants = await listTenants();
  return <SitesDashboard tenants={tenants} />;
}
