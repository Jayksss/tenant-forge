"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/button";

type Props = Omit<ButtonProps, "type"> & {
  idleLabel: string;
  pendingLabel?: string;
};

export function SubmitButton({
  idleLabel,
  pendingLabel = "저장 중…",
  disabled,
  ...props
}: Props) {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={disabled || pending} {...props}>
      {pending ? pendingLabel : idleLabel}
    </Button>
  );
}
