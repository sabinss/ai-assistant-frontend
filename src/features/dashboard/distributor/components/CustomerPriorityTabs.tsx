import type {
  DistributorPriorityFilter,
  DistributorPriorityFilterId,
  DistributorPriorityId,
} from "../types"

type CustomerPriorityTabsProps = {
  filters: DistributorPriorityFilter[]
  /** `null` means no priority filter (All). */
  activeFilterId: DistributorPriorityId | null
  onChange: (filterId: DistributorPriorityId | null) => void
}

export default function CustomerPriorityTabs({
  filters,
  activeFilterId,
  onChange,
}: CustomerPriorityTabsProps) {
  const handleClick = (filterId: DistributorPriorityFilterId) => {
    if (filterId === "all") {
      onChange(null)
      return
    }
    // Toggle off when clicking the already-active score chip.
    onChange(activeFilterId === filterId ? null : filterId)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((filter) => {
        const active =
          filter.id === "all"
            ? activeFilterId == null
            : filter.id === activeFilterId
        return (
          <button
            key={filter.id}
            type="button"
            title={
              filter.id === "all"
                ? "Show all customers in this card"
                : "Click again to clear this priority filter"
            }
            onClick={() => handleClick(filter.id)}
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
