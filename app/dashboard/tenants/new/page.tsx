import { redirect } from "next/navigation";

export default function LegacyNewTenantPage() {
  redirect("/dashboard/services/new");
}
