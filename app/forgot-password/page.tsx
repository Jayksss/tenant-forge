import Link from "next/link";
import { requestPasswordResetAction } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { sent, error } = await searchParams;

  return (
    <div className="flex min-h-full flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm border-zinc-200/80 shadow-lg dark:border-zinc-800">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-xl tracking-tight">비밀번호 찾기</CardTitle>
          <CardDescription>
            가입한 이메일로 비밀번호 재설정 링크를 보냅니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sent === "1" && (
            <p className="mb-4 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm leading-6">
              요청이 접수되었습니다. 등록된 이메일이 있으면 재설정 안내를 받게 됩니다.
              {process.env.NODE_ENV !== "production" && (
                <span className="mt-2 block text-muted-foreground">
                  개발 환경에서는 서버 콘솔에 재설정 링크가 출력됩니다.
                </span>
              )}
            </p>
          )}
          {error === "rate" && (
            <p className="mb-4 rounded-lg border border-warning/30 bg-warning-muted px-3 py-2 text-sm">
              요청이 너무 많습니다. 잠시 후 다시 시도하세요.
            </p>
          )}
          <form action={requestPasswordResetAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </div>
            <Button type="submit" className="w-full" variant="primary">
              재설정 링크 받기
            </Button>
          </form>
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
