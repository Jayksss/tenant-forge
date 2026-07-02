import Link from "next/link";
import { Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

export function ServicesEmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card-muted/50 px-6 py-20 text-center">
      <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-sm">
        <Leaf className="size-7" strokeWidth={1.5} aria-hidden />
      </div>
      <h2 className="mt-6 text-lg font-semibold text-foreground">
        아직 만든 사이트가 없습니다.
      </h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
        첫 사이트를 만들어 페이지와 메뉴를 꾸며 보세요.
      </p>
      <Tooltip content="몇 단계만 거치면 새 사이트를 바로 만들 수 있습니다.">
        <Button variant="primary" className="mt-8" asChild>
          <Link href="/dashboard/services/new">새 사이트 만들기</Link>
        </Button>
      </Tooltip>
    </div>
  );
}
