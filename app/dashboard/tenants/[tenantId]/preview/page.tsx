import Link from "next/link";
import { notFound } from "next/navigation";
import { getTenantById, enabledPublicModuleRoutes } from "@/lib/tenant-store";
import { MODULE_LABELS } from "@/lib/modules";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ new?: string }>;
};

const checklist = [
  "홈 히어로·푸터가 서비스 이름으로 자연스럽게 보이는지",
  "켠 모듈만 상단 메뉴와 카드에 나오는지",
  "각 모듈 페이지(게시판·예약 등) 데모 UI가 의도대로인지",
  "모듈 저장 후 이 화면을 새로고침해 반영되는지",
  "공개 URL을 새 탭으로 열어 방문자 시나리오를 밟아볼지",
];

export default async function TenantPreviewConsolePage({
  params,
  searchParams,
}: Props) {
  const { tenantId } = await params;
  const { new: isNew } = await searchParams;
  const tenant = getTenantById(tenantId);
  if (!tenant) notFound();

  const publicMods = enabledPublicModuleRoutes(tenant);
  const previewSrc = `/t/${tenant.slug}?tfPreview=1`;
  const liveSrc = `/t/${tenant.slug}`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href={`/dashboard/tenants/${tenant.id}`}
            className="text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
          >
            ← 테넌트 설정
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">사이트 미리보기</h1>
          <p className="mt-1 font-mono text-sm text-zinc-500">{tenant.slug}</p>
          {isNew === "1" && (
            <p className="mt-3 max-w-xl rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
              테넌트가 생성되었습니다. 아래 프레임에서 방문자 화면을 바로
              확인하고, 체크리스트로 UX를 점검해 보세요.
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={liveSrc}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:hover:bg-zinc-800"
          >
            공개 사이트 (새 탭)
          </Link>
          <Link
            href={previewSrc}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-500"
          >
            미리보기 배너 포함 (새 탭)
          </Link>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              내장 브라우저
            </h2>
            <span className="text-xs text-zinc-500">
              높이 720px · 가로는 반응형
            </span>
          </div>
          <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 shadow-inner dark:border-zinc-800 dark:bg-zinc-900">
            <iframe
              title={`${tenant.name} 미리보기`}
              src={previewSrc}
              className="h-[720px] w-full bg-white dark:bg-zinc-950"
            />
          </div>
        </section>

        <aside className="space-y-6">
          <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-sm font-semibold">빠른 테스트</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-4 text-sm text-zinc-600 dark:text-zinc-400">
              {checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          </section>
          <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="text-sm font-semibold">공개 메뉴에 켜진 모듈</h2>
            {publicMods.filter((id) => id !== "admin").length === 0 ? (
              <p className="mt-2 text-sm text-zinc-500">
                아직 없음. 설정에서 모듈을 켜 주세요.
              </p>
            ) : (
              <ul className="mt-2 space-y-1 text-sm">
                {publicMods
                  .filter((id) => id !== "admin")
                  .map((id) => (
                    <li key={id}>
                      <Link
                        href={`/t/${tenant.slug}/${id}?tfPreview=1`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-700 hover:underline dark:text-emerald-400"
                      >
                        {MODULE_LABELS[id]}
                      </Link>
                    </li>
                  ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
