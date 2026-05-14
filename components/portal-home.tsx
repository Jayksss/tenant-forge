import Link from "next/link";
import {
  MODULE_DESCRIPTIONS,
  MODULE_IDS,
  MODULE_LABELS,
} from "@/lib/modules";

const pillars = [
  {
    title: "Headless CMS",
    body: "콘텐츠 타입과 필드를 정의하고, 생성된 사이트와 API에서 동일한 소스로 쓰게 만드는 방향입니다.",
  },
  {
    title: "Module Builder",
    body: "게시판·회원·결제·예약 등 필요한 기능만 조합합니다. 켠 모듈만 공개 경로와 메뉴에 나타납니다.",
  },
  {
    title: "SaaS / Admin 생성",
    body: "테넌트 단위로 공개 사이트와 운영 화면을 분리하고, 관리자·권한 모듈로 운영 툴을 확장합니다.",
  },
  {
    title: "API 레이어",
    body: "Next.js Route Handler를 BFF로 두고, 이후 Spring Boot·MySQL로 같은 계약을 이식하기 쉽게 설계했습니다.",
  },
] as const;

const steps = [
  {
    step: "01",
    title: "테넌트 만들기",
    body: "이름과 슬러그로 서비스 공간을 만듭니다. `/t/슬러그`로 바로 접근할 수 있습니다.",
  },
  {
    step: "02",
    title: "모듈 조합",
    body: "대시보드에서 켤 기능을 선택·저장하면 공개 포털 메뉴가 즉시 반영됩니다.",
  },
  {
    step: "03",
    title: "생성된 사이트 확인",
    body: "선택한 모듈만 경로로 열리며, 아직 붙이지 않은 부분은 스텁으로 표시됩니다.",
  },
] as const;

export default function PortalHome() {
  return (
    <div className="flex min-h-full flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50">
      <div
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.12),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(16,185,129,0.08),transparent)]"
        aria-hidden
      />

      <header className="sticky top-0 z-20 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
          <Link
            href="/"
            className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50"
          >
            Tenant Forge
          </Link>
          <nav className="hidden items-center gap-1 text-sm text-zinc-600 md:flex dark:text-zinc-400">
            <a
              href="#pillars"
              className="rounded-lg px-3 py-2 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              플랫폼
            </a>
            <a
              href="#modules"
              className="rounded-lg px-3 py-2 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              모듈
            </a>
            <a
              href="#how"
              className="rounded-lg px-3 py-2 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
            >
              작동 방식
            </a>
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/dashboard"
              className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-medium text-zinc-800 shadow-sm hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              대시보드
            </Link>
            <Link
              href="/dashboard/tenants/new"
              className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400"
            >
              서비스 만들기
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pb-20 pt-16 sm:pt-24">
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            서비스 생성 포털 · 포트 20600
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
            기능 모듈을 조합해
            <span className="text-emerald-700 dark:text-emerald-400"> 운영 가능한 </span>
            웹 서비스를 만듭니다.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            단순 템플릿 편집기가 아니라, 게시판·회원·결제·예약·CMS·권한·알림·데이터
            모델·API까지 한 흐름에서 조립하는{" "}
            <strong className="font-medium text-zinc-800 dark:text-zinc-200">
              SaaS 조립 플랫폼
            </strong>
            의 시작점입니다. 지금은 Next.js로 학습·검증하고, 필요 시 Spring Boot와
            MySQL을 연결할 수 있습니다.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/tenants/new"
              className="inline-flex items-center justify-center rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-zinc-900/15 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:shadow-none dark:hover:bg-white"
            >
              새 테넌트 만들기
            </Link>
            <Link
              href="/t/demo-restaurant"
              className="inline-flex items-center justify-center rounded-xl border border-zinc-300 bg-white px-6 py-3 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              데모 사이트 열기
            </Link>
            <Link
              href="/dashboard"
              className="text-sm font-medium text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              콘솔 둘러보기 →
            </Link>
          </div>
          <dl className="mt-16 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                테넌트 URL
              </dt>
              <dd className="mt-2 font-mono text-sm text-zinc-800 dark:text-zinc-200">
                /t/<span className="text-emerald-700 dark:text-emerald-400">슬러그</span>
              </dd>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                호스트 라우팅
              </dt>
              <dd className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
                <code className="font-mono text-xs">*.localhost</code> → 동일 테넌트로
                연결
              </dd>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white/80 p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60">
              <dt className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                BFF API
              </dt>
              <dd className="mt-2 font-mono text-xs text-zinc-700 dark:text-zinc-300">
                GET/POST /api/tenants · PATCH /api/tenants/:id
              </dd>
            </div>
          </dl>
        </section>

        <section
          id="pillars"
          className="border-y border-zinc-200 bg-white py-20 dark:border-zinc-800 dark:bg-zinc-900/40"
        >
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-2xl font-semibold tracking-tight">플랫폼 성격</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              홈페이지 빌더가 아니라, 콘솔·콘텐츠·백오피스·API가 한 축으로 묶이는
              구조를 목표로 합니다.
            </p>
            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {pillars.map((p) => (
                <li
                  key={p.title}
                  className="rounded-2xl border border-zinc-100 bg-zinc-50/80 p-5 dark:border-zinc-800 dark:bg-zinc-950/50"
                >
                  <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {p.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="modules" className="mx-auto max-w-6xl px-4 py-20">
          <h2 className="text-2xl font-semibold tracking-tight">선택 가능한 모듈</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            대시보드에서 켜면 공개 사이트에 카드와 경로가 생깁니다. 라벨과 설명은
            코드의 단일 소스(
            <code className="rounded bg-zinc-200 px-1 font-mono text-xs dark:bg-zinc-800">
              lib/modules
            </code>
            )와 동기화됩니다.
          </p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MODULE_IDS.map((id) => (
              <li
                key={id}
                className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">
                    {MODULE_LABELS[id]}
                  </p>
                  {id === "admin" ? (
                    <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      기본
                    </span>
                  ) : (
                    <span className="font-mono text-[10px] text-zinc-400">{id}</span>
                  )}
                </div>
                <p className="mt-2 flex-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  {MODULE_DESCRIPTIONS[id]}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="how"
          className="border-t border-zinc-200 bg-zinc-100/50 py-20 dark:border-zinc-800 dark:bg-zinc-900/30"
        >
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-2xl font-semibold tracking-tight">작동 방식</h2>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              세 단계로 생성된 사이트(테넌트 포털)를 확인할 수 있습니다.
            </p>
            <ol className="mt-12 grid gap-8 lg:grid-cols-3">
              {steps.map((s) => (
                <li key={s.step} className="relative flex gap-4">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-sm font-bold text-white dark:bg-emerald-500"
                    aria-hidden
                  >
                    {s.step}
                  </span>
                  <div>
                    <h3 className="font-medium text-zinc-900 dark:text-zinc-100">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                      {s.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t border-zinc-200 bg-white py-10 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Tenant Forge
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Next.js 학습 중심 · 필요 시 Spring Boot + MySQL
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-zinc-600 dark:text-zinc-400">
            <Link href="/dashboard/tenants" className="hover:text-zinc-900 dark:hover:text-zinc-100">
              테넌트 목록
            </Link>
            <Link href="/dashboard/tenants/new" className="hover:text-zinc-900 dark:hover:text-zinc-100">
              새 서비스
            </Link>
            <a
              href="https://nextjs.org/docs"
              className="hover:text-zinc-900 dark:hover:text-zinc-100"
              target="_blank"
              rel="noreferrer"
            >
              Next.js 문서
            </a>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-6xl px-4 text-center text-xs text-zinc-400">
          로컬 개발: <span className="font-mono">npm run dev</span> →{" "}
          <span className="font-mono">http://localhost:20600</span>
        </p>
      </footer>
    </div>
  );
}
