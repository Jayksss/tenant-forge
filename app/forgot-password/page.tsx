import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-full flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm border-zinc-200/80 shadow-lg dark:border-zinc-800">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-xl tracking-tight">비밀번호 찾기</CardTitle>
          <CardDescription>
            현재 MVP 단계에서는 인증 UI만 제공됩니다. 관리자에게 문의하세요.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            향후 이메일 기반 비밀번호 재설정 기능이 추가될 예정입니다.
          </p>
        </CardContent>
        <CardFooter className="justify-center text-sm">
          <Link
            href="/login"
            className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            로그인으로 돌아가기
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
