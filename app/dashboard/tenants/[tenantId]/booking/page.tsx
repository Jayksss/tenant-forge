import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { parseBookingAdminPage } from "@/lib/booking";
import { BookingAdminSection } from "@/components/dashboard/booking-admin-section";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ page?: string; date?: string; month?: string }>;
};

export default async function TenantBookingPage({ params, searchParams }: Props) {
  const { tenantId } = await params;
  const sp = await searchParams;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  if (!tenant.modules.booking) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center text-sm text-zinc-500">
        예약 기능이 꺼져 있습니다.{" "}
        <a
          href={`/dashboard/tenants/${tenant.id}/modules`}
          className="text-emerald-700 hover:underline dark:text-emerald-400"
        >
          기능
        </a>
        탭에서 예약을 켜세요.
      </p>
    );
  }

  return (
    <BookingAdminSection
      tenant={tenant}
      page={parseBookingAdminPage(sp.page)}
      dateFilter={sp.date?.trim() || null}
      monthParam={sp.month}
    />
  );
}
