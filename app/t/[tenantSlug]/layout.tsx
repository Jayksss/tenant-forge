import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getTenantBySlug } from "@/lib/tenant-store";
import { navPages } from "@/lib/site-plan";
import { TenantPreviewBanner } from "@/components/tenant-site/tenant-preview-banner";
import { TenantAnalyticsBeacon } from "@/components/tenant-site/tenant-analytics-beacon";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function TenantSiteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tenantSlug: string }>;
}) {
  const { tenantSlug } = await params;
  const tenant = await getTenantBySlug(tenantSlug);
  if (!tenant) notFound();

  const links = navPages(tenant.sitePlan, tenant);
  const accent = tenant.primaryColor;

  return (
    <div
      className="flex min-h-screen flex-1 flex-col bg-white text-foreground"
      style={
        {
          "--tenant-accent": accent,
        } as React.CSSProperties
      }
    >
      <Suspense fallback={null}>
        <TenantPreviewBanner
          tenantId={tenant.id}
          tenantSlug={tenant.slug}
          status={tenant.status}
        />
      </Suspense>

      <Suspense fallback={null}>
        <TenantAnalyticsBeacon tenantSlug={tenant.slug} />
      </Suspense>

      <header className="sticky top-0 z-10 border-b border-border bg-card/90 backdrop-blur-md">
        <section className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <Link href={`/t/${tenant.slug}`} className="group block shrink-0">
            <p className="text-xs font-medium text-muted-foreground">공식 사이트</p>
            <p
              className="text-xl font-semibold tracking-tight group-hover:opacity-90"
              style={{ color: "var(--tenant-accent)" }}
            >
              {tenant.name}
            </p>
            {tenant.tagline ? (
              <p className="mt-0.5 text-xs text-muted-foreground">{tenant.tagline}</p>
            ) : null}
          </Link>
          <nav
            className="flex flex-wrap items-center gap-1 text-sm"
            aria-label="사이트 메뉴"
          >
            <Link
              href={`/t/${tenant.slug}`}
              className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              홈
            </Link>
            {links.map((p) => (
              <Link
                key={p.id}
                href={`/t/${tenant.slug}/${p.path}`}
                className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {p.label}
              </Link>
            ))}
          </nav>
        </section>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:py-12">
        {children}
      </main>

      <footer className="mt-auto border-t border-border bg-card py-8">
        <section className="mx-auto flex max-w-5xl flex-col gap-2 px-4 text-center text-sm text-muted-foreground sm:text-left">
          <p className="font-medium text-foreground">{tenant.name}</p>
          <p className="text-xs">문의 · 예약은 상단 메뉴를 이용해 주세요.</p>
          <p className="text-xs opacity-70">
            © {new Date().getFullYear()} {tenant.name}. All rights reserved.
          </p>
        </section>
      </footer>
    </div>
  );
}
