import type { DistributorWorkspaceId } from "../types"

type WorkspaceTab = {
  id: DistributorWorkspaceId
  label: string
  badge?: number
}

type DistributorWorkspaceSwitchProps = {
  tabs: WorkspaceTab[]
  activeId: DistributorWorkspaceId
  onChange: (id: DistributorWorkspaceId) => void
}

export default function DistributorWorkspaceSwitch({
  tabs,
  activeId,
  onChange,
}: DistributorWorkspaceSwitchProps) {
  return (
    <div className="mb-5 flex flex-wrap gap-1.5 border-b border-slate-200">
      {tabs.map((tab) => {
        const active = tab.id === activeId
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={[
              "inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition",
              active
                ? "border-blue-700 text-blue-700"
                : "border-transparent text-slate-500 hover:text-slate-800",
            ].join(" ")}
          >
            {tab.label}
            {typeof tab.badge === "number" && tab.badge > 0 ? (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-800">
                {tab.badge}
              </span>
            ) : null}
          </button>
        )
      })}
    </div>
  )
}
