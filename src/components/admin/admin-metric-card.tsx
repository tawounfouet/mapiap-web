import type { LucideIcon } from "lucide-react";

interface AdminMetricCardProps {
  icon: LucideIcon;
  label: string;
  value: number;
  detail: string;
  tone?: "navy" | "teal" | "amber" | "green";
}

const TONES = {
  navy: "bg-brand-navy/8 text-brand-navy",
  teal: "bg-brand-teal/10 text-brand-teal-dark",
  amber: "bg-amber-100 text-amber-800",
  green: "bg-emerald-100 text-emerald-800",
} as const;

export function AdminMetricCard({
  icon: Icon,
  label,
  value,
  detail,
  tone = "navy",
}: AdminMetricCardProps) {
  return (
    <article className="border-border rounded-2xl border bg-white p-5 shadow-[var(--mapiap-shadow-xs)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-brand-gray text-sm font-medium">{label}</p>
          <p className="text-brand-navy mt-2 text-3xl font-semibold tabular-nums">
            {value.toLocaleString("fr-FR")}
          </p>
        </div>
        <span
          className={`flex size-11 items-center justify-center rounded-xl ${TONES[tone]}`}
        >
          <Icon aria-hidden size={21} strokeWidth={1.9} />
        </span>
      </div>
      <p className="text-brand-gray mt-4 text-xs leading-5">{detail}</p>
    </article>
  );
}
