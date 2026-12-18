import type { DistributorCustomerDetailTab } from "../types"

type TabDef = {
  id: DistributorCustomerDetailTab
  label: string
  count?: number
}

type CustomerDetailTabsProps = {
  tabs: TabDef[]
  activeTab: DistributorCustomerDetailTab
  onChange: (tab: DistributorCustomerDetailTab) => void
}

export default function CustomerDetailTabs({
  tabs,
  activeTab,
  onChange,
}: CustomerDetailTabsProps) {
  return (
    <div
      className="flex gap-5 overflow-x-auto border-b border-slate-200"
      role="navigation"
      aria-label="Customer detail tabs"
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTab
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            aria-current={active ? "page" : undefined}
            className={[
              "shrink-0 border-b-2 px-1 py-3 text-sm whitespace-nowrap transition",
              active
                ? "border-blue-700 font-semibold text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-800",
            ].join(" ")}
          >
            {tab.label}
            {typeof tab.count === "number" ? (
              <span
                className={[
                  "ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium",
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "bg-slate-100 text-slate-500",
                ].join(" ")}
              >
                {tab.count}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
