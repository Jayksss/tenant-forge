import Link from "next/link";
import type { SitePage } from "@/lib/site-plan";
import type { Tenant } from "@/lib/tenant-types";

export function CustomPageContent({
  tenant,
  page,
}: {
  tenant: Tenant;
  page: SitePage;
}) {
  return (
    <article className="space-y-8">
      <header>
        <Link
          href={`/t/${tenant.slug}?tfPreview=1`}
          className="inline-flex text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
        >
          ← 홈으로
        </Link>
        <h1 className="mt-4 text-2xl font-semibold">{page.label}</h1>
      </header>
      {page.imageUrl ? (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <img
            src={page.imageUrl}
            alt=""
            className="aspect-[21/9] w-full object-cover"
          />
        </div>
      ) : null}
      <section className="prose prose-zinc max-w-none dark:prose-invert">
        {(page.customBody ?? "")
          .split(/\n\n+/)
          .filter(Boolean)
          .map((para) => (
            <p
              key={para.slice(0, 24)}
              className="text-base leading-7 text-zinc-700 dark:text-zinc-300"
            >
              {para}
            </p>
          ))}
        {!page.customBody?.trim() && (
          <p className="text-sm text-zinc-500">내용이 아직 없습니다.</p>
        )}
      </section>
    </article>
  );
}
