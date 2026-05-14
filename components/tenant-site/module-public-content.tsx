import Link from "next/link";
import type { Tenant } from "@/lib/tenant-store";
import type { ModuleId } from "@/lib/modules";
import { MODULE_LABELS } from "@/lib/modules";

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-lg font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
      {children}
    </h2>
  );
}

export function TenantPublicHome({
  tenant,
  moduleIds,
}: {
  tenant: Tenant;
  moduleIds: ModuleId[];
}) {
  const hasExtras = moduleIds.some((id) => id !== "admin");

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-gradient-to-br from-zinc-50 via-white to-emerald-50/40 px-6 py-12 shadow-sm dark:border-zinc-800 dark:from-zinc-900 dark:via-zinc-950 dark:to-emerald-950/20 sm:px-10 sm:py-16">
        <div className="relative max-w-2xl">
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">
            {tenant.name}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl dark:text-zinc-50">
            {tenant.name}에 오신 것을 환영합니다
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
            아래 메뉴에서 필요한 서비스로 이동할 수 있습니다. 문의나 예약이
            필요하시면 언제든지 연락 주세요.
          </p>
          {hasExtras ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {moduleIds.includes("booking") && (
                <Link
                  href={`/t/${tenant.slug}/booking`}
                  className="inline-flex rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-500"
                >
                  예약하기
                </Link>
              )}
              {moduleIds.includes("forum") && (
                <Link
                  href={`/t/${tenant.slug}/forum`}
                  className="inline-flex rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  소식 보기
                </Link>
              )}
              {moduleIds.includes("members") && (
                <Link
                  href={`/t/${tenant.slug}/members`}
                  className="inline-flex rounded-xl border border-zinc-300 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-800 hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  로그인
                </Link>
              )}
            </div>
          ) : null}
        </div>
      </section>

      {hasExtras ? (
        <section className="space-y-4">
          <SectionTitle>이용 가능한 서비스</SectionTitle>
          <ul className="grid gap-4 sm:grid-cols-2">
            {moduleIds
              .filter((id) => id !== "admin")
              .map((id) => (
                <li key={id}>
                  <Link
                    href={`/t/${tenant.slug}/${id}`}
                    className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:border-emerald-300/80 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-emerald-800/60"
                  >
                    <span className="text-base font-medium text-zinc-900 group-hover:text-emerald-800 dark:text-zinc-100 dark:group-hover:text-emerald-300">
                      {MODULE_LABELS[id]}
                    </span>
                    <span className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                      {id === "forum" && "공지와 소식을 확인하세요."}
                      {id === "members" && "회원 가입 및 로그인(데모 화면)입니다."}
                      {id === "payments" && "요금제 및 결제 안내를 확인하세요."}
                      {id === "booking" && "날짜와 시간을 선택해 예약할 수 있습니다."}
                      {id === "cms" && "페이지·콘텐츠 블록을 구성합니다."}
                      {id === "rbac" && "역할별 접근 권한을 설정합니다."}
                      {id === "notifications" && "알림 수신 설정을 관리합니다."}
                      {id === "dataModel" && "서비스 데이터 구조를 정의합니다."}
                      {id === "apiGen" && "외부 연동용 API 문서를 확인합니다."}
                    </span>
                    <span className="mt-4 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                      이동 →
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ) : (
        <section className="rounded-2xl border border-zinc-200 bg-zinc-50/80 px-6 py-10 text-center dark:border-zinc-800 dark:bg-zinc-900/30">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            아직 공개 메뉴가 없습니다. 운영자가 모듈을 켜면 이곳에 서비스 카드가
            나타납니다.
          </p>
        </section>
      )}
    </div>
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
      return (
        <div className="space-y-8">
          <div>
            {back}
            <h1 className="mt-4 text-2xl font-semibold">소식 · 게시판</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              {tenant.name}의 공지와 소식입니다.
            </p>
          </div>
          <ul className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/40">
            {[
              { t: "영업 시간 안내", d: "2026.05.10", s: "평일 09:00–18:00, 주말 휴무입니다." },
              { t: "신메뉴 출시", d: "2026.05.08", s: "시즌 한정 음료를 만나보세요." },
              { t: "시스템 점검 안내", d: "2026.05.01", s: "새벽 2시–4시 일시적으로 예약이 제한될 수 있습니다." },
            ].map((row) => (
              <li key={row.t} className="px-5 py-4">
                <p className="text-xs text-zinc-500">{row.d}</p>
                <p className="mt-1 font-medium text-zinc-900 dark:text-zinc-100">{row.t}</p>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{row.s}</p>
              </li>
            ))}
          </ul>
          <p className="text-xs text-zinc-500">
            데모용 목록입니다. 실제 서비스에서는 DB·API와 연동됩니다.
          </p>
        </div>
      );
    case "members":
      return (
        <div className="space-y-8">
          <div>
            {back}
            <h1 className="mt-4 text-2xl font-semibold">회원</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              가입 후 예약 내역과 알림을 한곳에서 관리할 수 있습니다.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/40">
              <h2 className="font-medium">로그인</h2>
              <div className="mt-4 space-y-3">
                <input
                  readOnly
                  placeholder="이메일"
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
                <input
                  readOnly
                  type="password"
                  placeholder="비밀번호"
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                />
                <button
                  type="button"
                  className="w-full rounded-lg bg-zinc-900 py-2 text-sm font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  로그인 (데모)
                </button>
              </div>
            </div>
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/40">
              <h2 className="font-medium">회원가입</h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                실제 가입 처리 전까지는 화면만 제공되는 미리보기입니다.
              </p>
              <button
                type="button"
                className="mt-6 w-full rounded-lg border border-zinc-300 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-600 dark:hover:bg-zinc-800"
              >
                약관 동의 후 가입하기
              </button>
            </div>
          </div>
        </div>
      );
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
    case "booking":
      return (
        <div className="space-y-8">
          <div>
            {back}
            <h1 className="mt-4 text-2xl font-semibold">예약</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              원하는 날짜와 시간을 선택해 주세요.
            </p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/40">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">이번 주</p>
            <div className="mt-4 grid grid-cols-7 gap-2 text-center text-xs">
              {["월", "화", "수", "목", "금", "토", "일"].map((d) => (
                <div key={d} className="py-2 font-medium text-zinc-500">
                  {d}
                </div>
              ))}
              {Array.from({ length: 7 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  className="rounded-lg border border-zinc-200 py-3 text-sm hover:border-emerald-400 hover:bg-emerald-50 dark:border-zinc-700 dark:hover:border-emerald-600 dark:hover:bg-emerald-950/40"
                >
                  {12 + i}
                </button>
              ))}
            </div>
            <p className="mt-4 text-xs text-zinc-500">
              데모: 버튼은 동작하지 않습니다. 실제 예약은 백엔드 연동 후 가능합니다.
            </p>
          </div>
        </div>
      );
    case "cms":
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
