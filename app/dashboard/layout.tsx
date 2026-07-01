import { redirect } from "next/navigation";
import { getPlatformUser } from "@/lib/platform-session";
import { AppSidebar } from "@/components/platform/app-sidebar";
import { AppHeader } from "@/components/platform/app-header";
import { MobileNav } from "@/components/platform/mobile-nav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getPlatformUser();
  if (!user) redirect("/login");

  return (
    <div className="flex min-h-full bg-white dark:bg-zinc-950">
      <AppSidebar />
      <div className="flex min-h-full min-w-0 flex-1 flex-col">
        <AppHeader user={user} />
        <main className="flex-1 overflow-auto p-6 md:p-8">{children}</main>
        <MobileNav />
      </div>
    </div>
  );
}
