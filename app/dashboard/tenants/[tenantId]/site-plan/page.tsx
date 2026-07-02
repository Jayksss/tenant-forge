import { redirect } from "next/navigation";

type Props = { params: Promise<{ tenantId: string }> };

export default async function SitePlanRedirectPage({ params }: Props) {
  const { tenantId } = await params;
  redirect(`/dashboard/tenants/${tenantId}/design`);
}
