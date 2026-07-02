import { cn } from "@/lib/utils";

type SaveNoticeProps = {
  show?: boolean;
  message?: string;
  className?: string;
};

export function SaveNotice({
  show,
  message = "저장되었습니다.",
  className,
}: SaveNoticeProps) {
  if (!show) return null;

  return (
    <p
      role="status"
      aria-live="polite"
      className={cn(
        "rounded-lg border border-success/30 bg-success-muted px-4 py-3 text-sm text-foreground",
        className,
      )}
    >
      {message}
    </p>
  );
}
