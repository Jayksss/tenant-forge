import Link from "next/link";
import { listTenants } from "@/lib/tenant-store";
import { MODULE_LABELS } from "@/lib/modules";

export default function DashboardHomePage() {
  const tenants = listTenants();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">대시보드</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          MVP는 메모리 스토어에 테넌트를 보관합니다. 프로덕션에서는 DB와
          Spring Boot 등 백엔드로 교체하면 됩니다.
        </p>
      </div>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          모듈 종류
        </h2>
        <ul className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          {Object.entries(MODULE_LABELS).map(([id, label]) => (
            <li
              key={id}
              className="flex justify-between gap-2 rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60"
            >
              <span className="font-medium">{label}</span>
              <span className="font-mono text-xs text-zinc-500">{id}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-lg font-semibold">최근 테넌트</h2>
          <Link
            href="/dashboard/tenants/new"
            className="rounded-lg bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            새 테넌트
          </Link>
        </div>
        {tenants.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
            아직 테넌트가 없습니다.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-zinc-100 dark:divide-zinc-800">
            {tenants.slice(0, 5).map((t) => (
              <li
                key={t.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0"
              >
                <div>
                  <p className="font-medium">{t.name}</p>
                  <p className="font-mono text-xs text-zinc-500">/{t.slug}</p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/t/${t.slug}`}
                    className="text-sm text-emerald-700 hover:underline dark:text-emerald-400"
                  >
                    공개 사이트
                  </Link>
                  <Link
                    href={`/dashboard/tenants/${t.id}`}
                    className="text-sm text-zinc-700 hover:underline dark:text-zinc-300"
                  >
                    설정
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-4 text-xs text-zinc-500">
          API: <span className="font-mono">GET /api/tenants</span>,{" "}
          <span className="font-mono">POST /api/tenants</span>,{" "}
          <span className="font-mono">PATCH /api/tenants/:id</span>,{" "}
          <span className="font-mono">DELETE /api/tenants/:id</span>
        </p>
      </section>
    </div>
  );
}
