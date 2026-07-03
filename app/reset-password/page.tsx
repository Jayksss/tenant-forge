import Link from "next/link";
import { resetPasswordAction } from "@/app/login/actions";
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

const ERROR_MESSAGES: Record<string, string> = {
  invalid: "링크가 만료되었거나 유효하지 않습니다. 다시 요청하세요.",
  weak_password: "비밀번호는 8자 이상이어야 합니다.",
  mismatch: "비밀번호가 일치하지 않습니다.",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;
  const errorMessage = error ? ERROR_MESSAGES[error] ?? "재설정에 실패했습니다." : null;

  if (!token) {
    return (
      <div className="flex min-h-full flex-1 items-center justify-center px-4 py-16">
        <Card className="w-full max-w-sm border-zinc-200/80 shadow-lg dark:border-zinc-800">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-xl tracking-tight">비밀번호 재설정</CardTitle>
            <CardDescription>유효한 재설정 링크가 필요합니다.</CardDescription>
          </CardHeader>
          <CardFooter className="justify-center text-sm">
            <Link href="/forgot-password" className="text-muted-foreground hover:text-foreground">
              비밀번호 찾기
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm border-zinc-200/80 shadow-lg dark:border-zinc-800">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-xl tracking-tight">새 비밀번호 설정</CardTitle>
          <CardDescription>8자 이상의 새 비밀번호를 입력하세요.</CardDescription>
        </CardHeader>
        <CardContent>
          {errorMessage && (
            <p className="mb-4 rounded-lg border border-warning/30 bg-warning-muted px-3 py-2 text-sm">
              {errorMessage}
            </p>
          )}
          <form action={resetPasswordAction} className="space-y-4">
            <input type="hidden" name="token" value={token} />
            <div className="space-y-2">
              <Label htmlFor="password">새 비밀번호</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">비밀번호 확인</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>
            <Button type="submit" className="w-full" variant="primary">
              비밀번호 변경
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-sm">
          <Link href="/login" className="text-muted-foreground hover:text-foreground">
            로그인으로 돌아가기
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
