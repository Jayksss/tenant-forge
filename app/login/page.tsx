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

export default function LoginPage() {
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
          <form action={loginAction} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">이메일</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
              />
            </div>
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
