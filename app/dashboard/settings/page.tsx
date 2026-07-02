import { getPlatformUser } from "@/lib/platform-session";
import { PageHeader } from "@/components/ui/page-header";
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
      <PageHeader
        title="계정"
        description="로그인 계정 정보를 확인합니다. 팀·도메인·알림 설정은 추후 추가됩니다."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">프로필</CardTitle>
          <CardDescription>현재 로그인된 계정</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex justify-between gap-4 border-b border-border py-2">
            <span className="text-muted-foreground">이름</span>
            <span className="font-medium">{user?.name ?? "—"}</span>
          </div>
          <div className="flex justify-between gap-4 py-2">
            <span className="text-muted-foreground">이메일</span>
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
          <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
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
