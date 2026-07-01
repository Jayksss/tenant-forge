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

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-full flex-1 items-center justify-center px-4 py-16">
      <Card className="w-full max-w-sm border-zinc-200/80 shadow-lg dark:border-zinc-800">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-xl tracking-tight">회원가입</CardTitle>
          <CardDescription>Tenant Forge 계정을 만듭니다.</CardDescription>
        </CardHeader>
        <CardContent>
          {error === "required" && (
            <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
              필수 항목을 입력하세요.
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
                required
              />
            </div>
            <Button type="submit" className="w-full" variant="primary">
              가입하기
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center text-sm">
          <Link
            href="/login"
            className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          >
            이미 계정이 있으신가요? 로그인
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
