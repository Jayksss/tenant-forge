"use client";

import { useRef } from "react";
import { deleteForumPostAction } from "@/app/dashboard/tenants/[tenantId]/forum/actions";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

type Props = {
  tenantId: string;
  postId: string;
  title: string;
};

export function ForumDeleteControl({ tenantId, postId, title }: Props) {
  const formRef = useRef<HTMLFormElement>(null);

  const handleClick = () => {
    const ok = window.confirm(
      `「${title}」 글을 삭제할까요?\n\n삭제하면 공개 게시판에서도 사라지며 되돌릴 수 없습니다.`,
    );
    if (ok) formRef.current?.requestSubmit();
  };

  return (
    <form ref={formRef} action={deleteForumPostAction}>
      <input type="hidden" name="tenantId" value={tenantId} />
      <input type="hidden" name="postId" value={postId} />
      <Tooltip content="공개 게시판에서 이 글을 영구 삭제합니다.">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive"
          onClick={handleClick}
        >
          삭제
        </Button>
      </Tooltip>
    </form>
  );
}
