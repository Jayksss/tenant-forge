import Link from "next/link";
import { redirect } from "next/navigation";
import { createTenant } from "@/lib/tenant-store";

async function createAction(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "");
  const slug = String(formData.get("slug") ?? "");
  if (!name.trim()) {
    redirect("/dashboard/tenants/new?error=name");
  }
  const tenant = createTenant(name, slug.trim() || undefined);
  redirect(`/dashboard/tenants/${tenant.id}/preview?new=1`);
}

export default async function NewTenantPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;
  const err = sp.error === "name";

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <Link
          href="/dashboard/tenants"
          className="text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
        >
          ← 테넌트 목록
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">새 테넌트</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          이름은 필수입니다. 슬러그는 비우면 이름에서 생성하거나(영문), 직접
          영문·숫자·하이픈으로 지정할 수 있습니다.
        </p>
      </div>

      {err && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
          서비스 이름을 입력하세요.
        </p>
      )}

      <form action={createAction} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">서비스 이름</span>
          <input
            name="name"
            required
            placeholder="예: 우리 동네 카페"
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">슬러그 (선택)</span>
          <input
            name="slug"
            placeholder="예: my-cafe"
            pattern="[a-z0-9-]{2,48}"
            title="영문 소문자, 숫자, 하이픈 2~48자"
            className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 font-mono text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950"
          />
        </label>
        <button
          type="submit"
          className="w-full rounded-lg bg-zinc-900 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          생성
        </button>
      </form>
    </div>
  );
}
