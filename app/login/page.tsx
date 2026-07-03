import Link from "next/link";
import { loginAction } from "./actions";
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
import { ThemeToggle } from "@/components/platform/theme-toggle";
import { Leaf } from "lucide-react";

const ERROR_MESSAGES: Record<string, string> = {
  required: "이메일과 비밀번호를 입력하세요.",
  invalid: "이메일 또는 비밀번호가 올바르지 않습니다.",
  rate: "로그인 시도가 너무 많습니다. 잠시 후 다시 시도하세요.",
  "2fa": "2단계 인증 코드가 올바르지 않습니다.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reset?: string }>;
}) {
  const { error, reset } = await searchParams;
  const errorMessage = error ? ERROR_MESSAGES[error] ?? "로그인에 실패했습니다." : null;
  const showTotp = error === "2fa";

  return (
    <div className="relative flex min-h-full flex-1 items-center justify-center bg-background px-4 py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(232,237,227,0.45)_0%,_transparent_50%)]" />
      <ThemeToggle className="fixed right-4 top-4 z-50 shadow-sm" />
      <Card className="relative w-full max-w-sm border-border shadow-lg">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Leaf className="size-6" aria-hidden />
          </div>
          <CardTitle className="text-xl tracking-tight">Tenant Forge</CardTitle>
          <CardDescription>서비스를 생성하고 관리하세요.</CardDescription>
        </CardHeader>
        <CardContent>
          {reset === "1" && (
            <p className="mb-4 rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm">
              비밀번호가 변경되었습니다. 새 비밀번호로 로그인하세요.
            </p>
          )}
          {errorMessage && (
            <p className="mb-4 rounded-lg border border-warning/30 bg-warning-muted px-3 py-2 text-sm">
              {errorMessage}
            </p>
          )}
          <form action={loginAction} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
              />
            </div>
            {showTotp && (
              <div className="space-y-2">
                <Label htmlFor="totpCode">2단계 인증 코드</Label>
                <Input
                  id="totpCode"
                  name="totpCode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="6자리 코드"
                  maxLength={6}
                />
              </div>
            )}
            <Button type="submit" className="w-full" variant="primary">
              로그인
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-2 text-center text-sm">
          <Link
            href="/signup"
            className="text-muted-foreground hover:text-foreground"
          >
            회원가입
          </Link>
          <Link
            href="/forgot-password"
            className="text-muted-foreground hover:text-foreground"
          >
            비밀번호 찾기
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
