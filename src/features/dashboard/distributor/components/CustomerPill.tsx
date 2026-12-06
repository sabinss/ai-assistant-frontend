type CustomerPillTone = "default" | "danger" | "warning" | "success"

const TONE_CLASS: Record<CustomerPillTone, string> = {
  default: "border-slate-200 bg-slate-50 text-slate-600",
  danger: "border-rose-200 bg-rose-50 text-rose-700",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-700",
}

type CustomerPillProps = {
  label: string
  tone?: CustomerPillTone
}

export default function CustomerPill({
  label,
  tone = "default",
}: CustomerPillProps) {
  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${TONE_CLASS[tone]}`}
    >
      {label}
    </span>
  )
}
