import * as React from "react";
import { cn } from "@/lib/utils";
import { Label } from "./label";

type FormFieldProps = {
  label: React.ReactNode;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
  labelClassName?: string;
};

/** 레이블과 입력 사이 간격이 있는 폼 필드 */
export function FormField({
  label,
  htmlFor,
  children,
  className,
  labelClassName,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <Label htmlFor={htmlFor} className={cn("leading-snug", labelClassName)}>
        {label}
      </Label>
      {children}
    </div>
  );
}
