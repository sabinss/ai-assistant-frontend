import { isOpenAction } from "../data/sampleCustomerWorkspace"
import type { DistributorAction } from "../types"
import { isPendingActionStatus } from "../utils/customerFilters"
import CustomerInlineActions, {
  type InlineActionOp,
} from "./CustomerInlineActions"
import CustomerPill from "./CustomerPill"

type CustomerDetailActionsTabProps = {
  actions: DistributorAction[]
  companyName: string
  busyActionId?: string | null
  onInlineAction: (
    companyId: string,
    op: InlineActionOp,
    actionId?: string
  ) => void
}

function actionTone(status: DistributorAction["status"]): string {
  if (status === "Completed") return "text-emerald-700"
  if (status === "Rejected") return "text-rose-700"
  if (status === "Approval" || status === "Snoozed") return "text-amber-700"
  return "text-slate-500"
}

export default function CustomerDetailActionsTab({
  actions,
  companyName,
  busyActionId,
  onInlineAction,
}: CustomerDetailActionsTabProps) {
  const openCount = actions.filter((a) => isOpenAction(a.status)).length
  const overdueCount = actions.filter((a) => {
    const s = String(a.status).trim().toLowerCase()
    return (s === "pending" || s === "approval") && a.due === "Overdue"
  }).length
  const approvalCount = actions.filter(
    (a) => String(a.status).trim().toLowerCase() === "approval"
  ).length
  const completedCount = actions.filter(
    (a) => String(a.status).trim().toLowerCase() === "completed"
  ).length

  const summary = [
    {
      label: "Open actions",
      count: openCount,
      sub: "Pending, approval or snoozed",
      tone: "text-slate-900",
    },
    {
      label: "Overdue",
      count: overdueCount,
      sub: "Requires immediate attention",
      tone: "text-rose-700",
    },
    {
      label: "Awaiting approval",
      count: approvalCount,
      sub: "Manager decision needed",
      tone: "text-amber-700",
    },
    {
      label: "Completed",
      count: completedCount,
      sub: "Finished actions",
      tone: "text-emerald-700",
    },
  ]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {summary.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm"
          >
            <p className="text-sm text-slate-500">{item.label}</p>
            <p className={`mt-1 text-2xl font-semibold ${item.tone}`}>
              {item.count}
            </p>
            <p className="mt-1 text-sm text-slate-500">{item.sub}</p>
          </div>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
          <h2 className="text-base font-semibold text-slate-900">
            Action history
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage all actions for {companyName}. Updates also appear in the
            Customer Dashboard.
          </p>
        </div>

        {actions.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-slate-500">
            No actions recorded for this customer.
          </div>
        ) : (
          <div>
            {actions.map((action) => (
              <article
                key={action.id}
                className="grid grid-cols-1 gap-3 border-b border-slate-100 px-4 py-4 last:border-b-0 sm:grid-cols-[minmax(0,1.7fr)_minmax(0,0.7fr)_minmax(0,0.6fr)_minmax(0,1fr)] sm:items-start sm:gap-4 sm:px-5"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {action.title}{" "}
                    <span
                      className={
                        action.priority === "Critical"
                          ? "text-rose-700"
                          : action.priority === "High"
                            ? "text-amber-700"
                            : "text-slate-500"
                      }
                    >
                      {action.priority}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{action.reason}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Assigned to
                  </p>
                  <p className="mt-1 text-sm text-slate-800">
                    {action.assignedTo}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    Due / status
                  </p>
                  <p
                    className={`mt-1 text-sm font-semibold ${
                      action.due === "Overdue"
                        ? "text-rose-700"
                        : "text-slate-900"
                    }`}
                  >
                    {action.due}
                  </p>
                  <p className={`mt-0.5 text-xs font-semibold ${actionTone(action.status)}`}>
                    {action.status}
                  </p>
                </div>
                <div className="flex flex-wrap items-start gap-2">
                  {isPendingActionStatus(action.status) ? (
                    <CustomerInlineActions
                      action={action}
                      customerId={action.customerId}
                      actionStatus={action.status}
                      actionId={action.id}
                      busy={busyActionId === action.id}
                      onAction={onInlineAction}
                    />
                  ) : (
                    <CustomerPill
                      label={action.status}
                      tone={
                        action.status === "Completed"
                          ? "success"
                          : action.status === "Rejected"
                            ? "danger"
                            : "default"
                      }
                    />
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
