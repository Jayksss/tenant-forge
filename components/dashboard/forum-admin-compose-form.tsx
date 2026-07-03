"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createForumPostAction } from "@/app/dashboard/tenants/[tenantId]/forum/actions";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

type Props = {
  tenantId: string;
};

export function ForumAdminComposeForm({ tenantId }: Props) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <form
      ref={formRef}
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        setMessage(null);
        const formData = new FormData(e.currentTarget);
        startTransition(async () => {
          const result = await createForumPostAction(formData);
          if (!result.ok) {
            setError(result.error ?? "저장에 실패했습니다.");
            return;
          }
          formRef.current?.reset();
          setMessage("글이 등록되었습니다.");
          router.refresh();
        });
      }}
    >
      <input type="hidden" name="tenantId" value={tenantId} />
      {message ? (
        <p className="rounded-lg border border-primary/20 bg-primary/5 px-3 py-2 text-sm">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive-muted px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <FormField label="제목">
        <Input name="title" required maxLength={300} disabled={pending} />
      </FormField>
      <FormField label="본문">
        <Textarea name="body" required rows={4} disabled={pending} />
      </FormField>
      <Tooltip content="작성자는 「관리자」로 표시되며 공개 게시판에 바로 올라갑니다.">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? "등록 중…" : "글 올리기"}
        </Button>
      </Tooltip>
    </form>
  );
}
