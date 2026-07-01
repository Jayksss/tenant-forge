import { notFound } from "next/navigation";
import { getTenantById } from "@/lib/tenant-store";
import { navPages, portalUrl } from "@/lib/site-plan";
import { MODULE_LABELS } from "@/lib/modules";
import { HomeSlidesEditor } from "@/components/dashboard/home-slides-editor";
import { sitePagePathInputProps } from "@/lib/tenant-slug";
import { Tooltip } from "@/components/ui/tooltip";
import {
  saveSitePlanAction,
  addCustomPageAction,
  removeCustomPageAction,
  goToFullPreviewAction,
} from "./actions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ tenantId: string }>;
  searchParams: Promise<{ new?: string }>;
};

export default async function SitePlanPage({ params, searchParams }: Props) {
  const { tenantId } = await params;
  const { new: isNew } = await searchParams;
  const tenant = await getTenantById(tenantId);
  if (!tenant) notFound();

  const plan = tenant.sitePlan;
  const navigation = navPages(plan, tenant);
  const customPages = plan.pages.filter((p) => p.type === "custom");
  const modulePages = plan.pages.filter((p) => p.type === "module");

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">페이지·메뉴 설정</h2>
          {isNew === "1" && (
            <p className="mt-3 max-w-xl rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-900/40 dark:bg-emerald-950/40 dark:text-emerald-100">
              사이트가 만들어졌습니다. 홈·메뉴를 정한 뒤 화면 꾸미기 또는
              미리보기에서 확인하세요.
            </p>
          )}
          <p className="mt-1 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
            홈 글·메뉴·추가 페이지를 설정합니다. 홈 화면 순서·슬라이드는{" "}
            <strong>화면 꾸미기</strong> 탭에서 끌어서 바꿀 수 있습니다.
          </p>
        </div>
        <form action={goToFullPreviewAction}>
          <input type="hidden" name="tenantId" value={tenant.id} />
          <Tooltip content="모든 페이지를 한 화면에서 차례로 확인합니다.">
            <button
              type="submit"
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500"
            >
              전체 미리보기 →
            </button>
          </Tooltip>
        </form>
      </header>

      <section className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
        <p className="text-xs font-medium uppercase tracking-wide text-zinc-500">
          공개 후 사이트 주소
        </p>
        <p className="mt-1 font-mono text-sm text-emerald-800 dark:text-emerald-300">
          {portalUrl(tenant.slug, "", tenant.status === "draft")}
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          지금은 개발용 주소{" "}
          <code className="font-mono">{tenant.slug}.localhost:20600</code>{" "}
          로도 같은 화면을 볼 수 있습니다.
        </p>
      </section>

      <form
        action={saveSitePlanAction}
        className="space-y-8 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <input type="hidden" name="tenantId" value={tenant.id} />

        <div className="flex justify-end border-b border-zinc-100 pb-4 dark:border-zinc-800">
          <Tooltip content="홈 글·메뉴·추가 페이지 내용을 저장합니다.">
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              설정 저장
            </button>
          </Tooltip>
        </div>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">홈 화면</h2>
          <label className="block space-y-1">
            <span className="text-sm font-medium">메인 헤드라인</span>
            <input
              name="headline"
              defaultValue={plan.home.headline}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">부제 (서비스명 등)</span>
            <input
              name="subheadline"
              defaultValue={plan.home.subheadline}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">소개 문단</span>
            <textarea
              name="intro"
              rows={3}
              defaultValue={plan.home.intro}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <HomeSlidesEditor initialSlides={plan.home.slides} />
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">메뉴 (기능 페이지)</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            기능 켜기/끄기는 <strong>기능</strong> 탭에서 합니다. 여기서는
            메뉴에 어떤 페이지가 들어가는지 확인합니다.
          </p>
          <ul className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {modulePages.map((p) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <span className="font-medium">
                  {p.moduleId ? MODULE_LABELS[p.moduleId] : p.label}
                </span>
                <span className="font-mono text-xs text-zinc-500">
                  /{p.path}
                  {p.moduleId && !tenant.modules[p.moduleId] && (
                    <span className="ml-2 text-amber-600">(기능 꺼짐)</span>
                  )}
                </span>
              </li>
            ))}
            {modulePages.length === 0 && (
              <li className="px-4 py-3 text-sm text-zinc-500">
                켜진 기능이 없습니다. 기능 탭에서 필요한 항목을 켜세요.
              </li>
            )}
          </ul>
          {navigation.length > 0 && (
            <p className="text-xs text-zinc-500">
              미리보기 메뉴 순서:{" "}
              {navigation.map((p) => p.label).join(" · ")}
            </p>
          )}
        </section>

        {customPages.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold">추가 페이지</h2>
            {customPages.map((p) => (
              <article
                key={p.id}
                className="space-y-3 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
              >
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-500">메뉴 이름</span>
                  <input
                    name={`label_${p.id}`}
                    defaultValue={p.label}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-500">
                    페이지 주소 (영문·하이픈)
                  </span>
                  <input
                    name={`path_${p.id}`}
                    defaultValue={p.path}
                    {...sitePagePathInputProps}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-500">
                    상단 이미지 주소 (선택)
                  </span>
                  <input
                    name={`imageUrl_${p.id}`}
                    type="url"
                    defaultValue={p.imageUrl ?? ""}
                    placeholder="https://example.com/photo.jpg"
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-zinc-500">본문</span>
                  <textarea
                    name={`body_${p.id}`}
                    rows={4}
                    defaultValue={p.customBody ?? ""}
                    className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name={`nav_${p.id}`}
                    defaultChecked={p.inNav}
                    className="size-4 rounded border-zinc-300"
                  />
                  상단 메뉴에 표시
                </label>
              </article>
            ))}
          </section>
        )}

        <div className="flex justify-end border-t border-zinc-100 pt-4 dark:border-zinc-800">
          <Tooltip content="홈 글·메뉴·추가 페이지 내용을 저장합니다.">
            <button
              type="submit"
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
            >
              설정 저장
            </button>
          </Tooltip>
        </div>
      </form>

      <section className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50/50 p-6 dark:border-zinc-700 dark:bg-zinc-950/30">
        <h2 className="text-lg font-semibold">새 페이지 추가</h2>
        <form action={addCustomPageAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input type="hidden" name="tenantId" value={tenant.id} />
          <div className="flex justify-end sm:col-span-2">
            <Tooltip content="회사 소개 등 새 메뉴 페이지를 만듭니다.">
              <button
                type="submit"
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900"
              >
                페이지 추가
              </button>
            </Tooltip>
          </div>
          <label className="block space-y-1">
            <span className="text-sm font-medium">메뉴 이름</span>
            <input
              name="label"
              required
              placeholder="예: 회사 소개"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-sm font-medium">페이지 주소</span>
            <input
              name="path"
              required
              placeholder="about"
              {...sitePagePathInputProps}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 font-mono text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-sm font-medium">상단 이미지 주소 (선택)</span>
            <input
              name="imageUrl"
              type="url"
              placeholder="https://example.com/photo.jpg"
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-sm font-medium">본문</span>
            <textarea
              name="body"
              rows={4}
              className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
            />
          </label>
          <div className="flex justify-end sm:col-span-2">
            <Tooltip content="입력한 내용으로 새 페이지를 추가합니다.">
              <button
                type="submit"
                className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900"
              >
                페이지 추가
              </button>
            </Tooltip>
          </div>
        </form>
        {customPages.length > 0 && (
          <ul className="mt-4 space-y-2">
            {customPages.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <span>{p.label}</span>
                <form action={removeCustomPageAction}>
                  <input type="hidden" name="tenantId" value={tenant.id} />
                  <input type="hidden" name="pageId" value={p.id} />
                  <Tooltip content="이 페이지와 메뉴 항목을 삭제합니다.">
                    <button type="submit" className="text-red-700 hover:underline dark:text-red-400">
                      삭제
                    </button>
                  </Tooltip>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
