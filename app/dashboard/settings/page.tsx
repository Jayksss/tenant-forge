import { getPlatformUser } from "@/lib/platform-session";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function SettingsPage() {
  const user = await getPlatformUser();

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          계정 및 플랫폼 설정 (확장 예정)
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">프로필</CardTitle>
          <CardDescription>현재 로그인된 계정 정보</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between gap-4 border-b border-zinc-100 py-2 dark:border-zinc-800">
            <span className="text-zinc-500">이름</span>
            <span className="font-medium">{user?.name ?? "—"}</span>
          </div>
          <div className="flex justify-between gap-4 py-2">
            <span className="text-zinc-500">이메일</span>
            <span className="font-medium">{user?.email ?? "—"}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">향후 추가 예정</CardTitle>
          <CardDescription>
            팀 초대, API 키, 알림, 결제, 도메인 연결 등
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="list-inside list-disc space-y-1 text-sm text-zinc-600 dark:text-zinc-400">
            <li>조직·팀 관리</li>
            <li>배포·도메인 설정</li>
            <li>API 키 및 웹훅</li>
            <li>알림 및 보안</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
