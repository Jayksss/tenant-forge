import Link from "next/link";
import { CreateServiceWizard } from "@/components/platform/create-service-wizard";

export default function NewServicePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
        >
          ← 홈
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          새 사이트 만들기
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          단계별로 사이트를 만듭니다. 완료 후 페이지·기능 설정을 이어갈 수
          있습니다.
        </p>
      </div>
      <CreateServiceWizard />
    </div>
  );
}
