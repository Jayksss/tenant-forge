import { redirect } from "next/navigation";

type Props = { params: Promise<{ tenantId: string }> };

export default async function EditorRedirectPage({ params }: Props) {
  const { tenantId } = await params;
  redirect(`/dashboard/tenants/${tenantId}/design`);
}
