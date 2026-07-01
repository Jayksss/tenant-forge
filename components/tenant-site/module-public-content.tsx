import Link from "next/link";
import type { Tenant } from "@/lib/tenant-types";
import type { ModuleId } from "@/lib/modules";
import { MODULE_LABELS } from "@/lib/modules";
import { TenantPublicHome } from "@/components/tenant-site/tenant-public-home";

export { TenantPublicHome };

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
      {children}
    </h2>
  );
}

export function ModulePublicContent({
  tenant,
  moduleId,
}: {
  tenant: Tenant;
  moduleId: ModuleId;
}) {
  const back = (
    <Link
      href={`/t/${tenant.slug}`}
      className="inline-flex text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
    >
      ← 홈으로
    </Link>
  );

  switch (moduleId) {
    case "forum":
    case "members":
    case "booking":
      return null;
    case "payments":
      return (
        <div className="space-y-8">
          <div>
            {back}
            <h1 className="mt-4 text-2xl font-semibold">요금 안내</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              선택한 플랜으로 결제할 수 있습니다. (연동 전 데모)
            </p>
          </div>
          <div className="grid gap-4 lg:grid-cols-3">
            {[
              { n: "베이직", p: "₩9,900", f: ["기본 예약", "이메일 알림"] },
              { n: "스탠다드", p: "₩29,900", f: ["우선 예약", "SMS 알림", "리포트"], highlight: true },
              { n: "프로", p: "문의", f: ["전용 담당", "API", "맞춤 모듈"] },
            ].map((plan) => (
              <div
                key={plan.n}
                className={`rounded-2xl border p-6 ${
                  plan.highlight
                    ? "border-emerald-400 bg-emerald-50/60 shadow-md dark:border-emerald-700 dark:bg-emerald-950/30"
                    : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900/40"
                }`}
              >
                <p className="text-sm font-medium text-zinc-500">{plan.n}</p>
                <p className="mt-2 text-2xl font-semibold">{plan.p}</p>
                <ul className="mt-4 space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                  {plan.f.map((x) => (
                    <li key={x}>· {x}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="mt-6 w-full rounded-lg bg-zinc-900 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  선택하기
                </button>
              </div>
            ))}
          </div>
        </div>
      );
    case "payments":
      return (
        <div className="space-y-6">
          <div>
            {back}
            <h1 className="mt-4 text-2xl font-semibold">콘텐츠</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              페이지 블록을 구성하는 Headless CMS 영역입니다.
            </p>
          </div>
          <div className="space-y-4 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/80 p-8 text-center dark:border-zinc-700 dark:bg-zinc-900/30">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              히어로 · FAQ · 갤러리 블록이 여기에 렌더링됩니다.
            </p>
          </div>
        </div>
      );
    case "rbac":
      return (
        <div className="space-y-6">
          <div>
            {back}
            <h1 className="mt-4 text-2xl font-semibold">권한</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              역할별로 메뉴와 API 접근을 제한합니다.
            </p>
          </div>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 text-xs text-zinc-500 dark:border-zinc-800">
              <tr>
                <th className="py-2">역할</th>
                <th className="py-2">예약</th>
                <th className="py-2">게시판</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              <tr>
                <td className="py-3 font-medium">방문자</td>
                <td>읽기</td>
                <td>읽기</td>
              </tr>
              <tr>
                <td className="py-3 font-medium">회원</td>
                <td>생성</td>
                <td>댓글</td>
              </tr>
              <tr>
                <td className="py-3 font-medium">운영자</td>
                <td>전체</td>
                <td>전체</td>
              </tr>
            </tbody>
          </table>
        </div>
      );
    case "notifications":
      return (
        <div className="space-y-6">
          <div>
            {back}
            <h1 className="mt-4 text-2xl font-semibold">알림</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              예약 확정, 마케팅 수신 여부를 설정합니다.
            </p>
          </div>
          <ul className="space-y-3">
            {[
              { t: "예약이 확정되었습니다", time: "10분 전", on: true },
              { t: "이벤트 안내", time: "어제", on: false },
            ].map((n) => (
              <li
                key={n.t}
                className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-3 dark:border-zinc-800 dark:bg-zinc-900/40"
              >
                <div>
                  <p className="font-medium">{n.t}</p>
                  <p className="text-xs text-zinc-500">{n.time}</p>
                </div>
                <span className="text-xs text-zinc-500">{n.on ? "읽음" : "새 알림"}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    case "dataModel":
      return (
        <div className="space-y-6">
          <div>
            {back}
            <h1 className="mt-4 text-2xl font-semibold">데이터 모델</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              엔티티와 필드를 정의하면 API와 DB 스키마에 반영됩니다.
            </p>
          </div>
          <pre className="overflow-x-auto rounded-2xl border border-zinc-200 bg-zinc-950 p-4 text-xs text-emerald-100 dark:border-zinc-800">
            {`entity Reservation {\n  id: uuid\n  startsAt: datetime\n  customer: ref(User)\n}`}
          </pre>
        </div>
      );
    case "apiGen":
      return (
        <div className="space-y-6">
          <div>
            {back}
            <h1 className="mt-4 text-2xl font-semibold">API</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              외부 시스템 연동을 위한 엔드포인트 예시입니다.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-950 p-4 font-mono text-xs text-zinc-100 dark:border-zinc-800">
            <p className="text-emerald-400">GET</p>
            <p>/api/v1/tenants/{tenant.slug}/bookings</p>
          </div>
        </div>
      );
    case "admin":
      return (
        <div className="space-y-6">
          <div>
            {back}
            <h1 className="mt-4 text-2xl font-semibold">운영 콘솔</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              실제 운영에서는 별도 URL 또는 로그인 후 접근합니다.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
          >
            Tenant Forge 대시보드로 이동
          </Link>
        </div>
      );
    default:
      return null;
  }
}
