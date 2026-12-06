import type {
  DistributorPriorityFilter,
  DistributorPriorityId,
} from "../types"

type CustomerPriorityTabsProps = {
  filters: DistributorPriorityFilter[]
  /** `null` means no priority filter (show all matching the group). */
  activeFilterId: DistributorPriorityId | null
  onChange: (filterId: DistributorPriorityId | null) => void
}

export default function CustomerPriorityTabs({
  filters,
  activeFilterId,
  onChange,
}: CustomerPriorityTabsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((filter) => {
        const active = filter.id === activeFilterId
        return (
          <button
            key={filter.id}
            type="button"
            title="Click again to clear this priority filter"
            onClick={() => onChange(active ? null : filter.id)}
            className={[
              "rounded-full px-3.5 py-1.5 text-sm font-medium transition",
              active
                ? "bg-blue-700 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
            ].join(" ")}
            aria-pressed={active}
          >
            {filter.label}
            <span className={active ? "text-blue-100" : "text-slate-400"}>
              {" "}
              · {filter.count}
            </span>
          </button>
        )
      })}
    </div>
  )
}
