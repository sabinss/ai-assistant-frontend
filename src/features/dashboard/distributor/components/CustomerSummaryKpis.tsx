import type {
  DistributorSummaryGroupId,
  DistributorSummaryStat,
} from "../types"
import CustomerSummaryKpiCard from "./CustomerSummaryKpiCard"

type CustomerSummaryKpisProps = {
  stats: DistributorSummaryStat[]
  activeGroupId: DistributorSummaryGroupId
  onGroupChange: (groupId: DistributorSummaryGroupId) => void
}

export default function CustomerSummaryKpis({
  stats,
  activeGroupId,
  onGroupChange,
}: CustomerSummaryKpisProps) {
  console.log(
    "[CustomerSummaryKpis] displayed card counts",
    stats.map((stat) => ({
      id: stat.id,
      label: stat.label,
      count: stat.count,
    }))
  )

  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Customer summary
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {stats.map((stat) => (
          <CustomerSummaryKpiCard
            key={stat.id}
            stat={stat}
            active={stat.id === activeGroupId}
            onClick={onGroupChange}
          />
        ))}
      </div>
    </div>
  )
}
