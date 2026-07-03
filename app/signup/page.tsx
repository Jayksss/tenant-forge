import Link from "next/link";
import { signupAction } from "@/app/login/actions";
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
import { Leaf } from "lucide-react";

const ERROR_MESSAGES: Record<string, string> = {
  required: "필수 항목을 입력하세요.",
  weak_password: "비밀번호는 8자 이상이어야 합니다.",
  email_taken: "이미 사용 중인 이메일입니다.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const errorMessage = error ? ERROR_MESSAGES[error] ?? "가입에 실패했습니다." : null;

  return (
    <div className="relative flex min-h-full flex-1 items-center justify-center bg-background px-4 py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(232,237,227,0.45)_0%,_transparent_50%)]" />
      <Card className="relative w-full max-w-sm border-border shadow-lg">
        <CardHeader className="space-y-3 text-center">
          <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Leaf className="size-6" aria-hidden />
          </div>
          <CardTitle className="text-xl tracking-tight">회원가입</CardTitle>
          <CardDescription>Tenant Forge 계정을 만듭니다.</CardDescription>
        </CardHeader>
        <CardContent>
          {errorMessage && (
            <p className="mb-4 rounded-lg border border-warning/30 bg-warning-muted px-3 py-2 text-sm">
              {errorMessage}
            </p>
          )}
          <form action={signupAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">이름</Label>
              <Input id="name" name="name" placeholder="홍길동" />
            </div>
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
            <div className="space-y-2">
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
              />
              <p className="text-xs text-muted-foreground">8자 이상</p>
            </div>
            <Button type="submit" className="w-full" variant="primary">
              가입하기
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-sm">
          <Link href="/login" className="text-muted-foreground hover:text-foreground">
            이미 계정이 있으신가요? 로그인
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
