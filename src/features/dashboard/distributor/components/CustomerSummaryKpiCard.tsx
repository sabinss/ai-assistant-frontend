import type {
  DistributorSummaryStat,
  DistributorSummaryTone,
} from "../types"

const TONE_STYLES: Record<
  DistributorSummaryTone,
  { label: string; count: string; activeBorder: string }
> = {
  danger: {
    label: "text-rose-700",
    count: "text-rose-800",
    activeBorder: "border-blue-500 ring-1 ring-blue-500/30",
  },
  warning: {
    label: "text-amber-700",
    count: "text-amber-800",
    activeBorder: "border-blue-500 ring-1 ring-blue-500/30",
  },
  success: {
    label: "text-emerald-700",
    count: "text-emerald-800",
    activeBorder: "border-blue-500 ring-1 ring-blue-500/30",
  },
  neutral: {
    label: "text-slate-600",
    count: "text-slate-900",
    activeBorder: "border-blue-500 ring-1 ring-blue-500/30",
  },
}

type CustomerSummaryKpiCardProps = {
  stat: DistributorSummaryStat
  active?: boolean
  onClick?: (statId: DistributorSummaryStat["id"]) => void
}

export default function CustomerSummaryKpiCard({
  stat,
  active = false,
  onClick,
}: CustomerSummaryKpiCardProps) {
  const tone = TONE_STYLES[stat.tone]
  const interactive = Boolean(onClick)

  return (
    <button
      type="button"
      disabled={!interactive}
      onClick={() => onClick?.(stat.id)}
      className={[
        "min-h-[100px] rounded-xl border bg-white px-4 py-3.5 text-left shadow-sm transition",
        active ? tone.activeBorder : "border-slate-200 hover:border-slate-300",
        interactive ? "cursor-pointer" : "cursor-default",
      ].join(" ")}
      aria-pressed={active}
    >
      <p className={`text-sm font-medium ${tone.label}`}>{stat.label}</p>
      <p className={`mt-1 text-3xl font-semibold tracking-tight ${tone.count}`}>
        {stat.count.toLocaleString("en-US")}
      </p>
      <p className="mt-1 text-sm text-slate-500">{stat.description}</p>
    </button>
  )
}
