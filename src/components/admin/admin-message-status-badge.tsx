import {
  adminMessageStatusLabel,
  notificationStatusLabel,
} from "@/features/contact/model/admin-message";
import { cn } from "@/lib/utils/cn";

const MESSAGE_STYLES: Record<string, string> = {
  new: "border-sky-200 bg-sky-50 text-sky-800",
  to_review: "border-amber-200 bg-amber-50 text-amber-800",
  in_progress: "border-violet-200 bg-violet-50 text-violet-800",
  resolved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  archived: "border-slate-200 bg-slate-100 text-slate-700",
};

const NOTIFICATION_STYLES: Record<string, string> = {
  delivered: "border-emerald-200 bg-emerald-50 text-emerald-800",
  accepted: "border-teal-200 bg-teal-50 text-teal-800",
  failed: "border-red-200 bg-red-50 text-red-800",
  bounced: "border-red-200 bg-red-50 text-red-800",
  suppressed: "border-slate-200 bg-slate-100 text-slate-700",
  unknown: "border-amber-200 bg-amber-50 text-amber-800",
};

interface StatusBadgeProps {
  emptyLabel?: string;
  status: string | null;
  type?: "message" | "notification";
}

export function AdminMessageStatusBadge({
  emptyLabel = "En attente",
  status,
  type = "message",
}: StatusBadgeProps) {
  const key = status ?? "pending";
  const label =
    type === "message"
      ? adminMessageStatusLabel(key)
      : status
        ? notificationStatusLabel(status)
        : emptyLabel;
  const styles =
    type === "message" ? MESSAGE_STYLES[key] : NOTIFICATION_STYLES[key];

  return (
    <span
      className={cn(
        "inline-flex min-h-7 items-center rounded-full border px-2.5 py-1 text-xs font-semibold whitespace-nowrap",
        styles ?? "border-slate-200 bg-slate-50 text-slate-700",
      )}
    >
      {label}
    </span>
  );
}
