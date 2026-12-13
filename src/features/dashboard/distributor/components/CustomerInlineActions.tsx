import type { DistributorAction } from "../types"
import { isOpenAction } from "../data/sampleCustomerWorkspace"

export type InlineActionOp = "complete" | "snooze" | "reject" | "resume"

type CustomerInlineActionsProps = {
  action: DistributorAction | null
  /** Used when there is no pending action so Complete/Reject still have a target id. */
  customerId?: string
  busy?: boolean
  onAction: (actionId: string, op: InlineActionOp) => void
}

export default function CustomerInlineActions({
  action,
  customerId,
  busy = false,
  onAction,
}: CustomerInlineActionsProps) {
  // Status API expects company_id for the row.
  const companyId = customerId || action?.customerId || ""
  const canAct = Boolean(companyId)

  // Always show Complete + Reject (including the former "No pending action" state).
  if (!action || !isOpenAction(action.status)) {
    return (
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          disabled={busy || !canAct}
          onClick={() => onAction(companyId, "complete")}
          className="rounded-lg border border-blue-700 bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-blue-800 disabled:opacity-60"
        >
          Complete
        </button>
        <button
          type="button"
          disabled={busy || !canAct}
          onClick={() => onAction(companyId, "reject")}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          Reject
        </button>
      </div>
    )
  }

  if (action.status === "Snoozed") {
    return (
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          disabled={busy || !canAct}
          onClick={() => onAction(companyId, "complete")}
          className="rounded-lg border border-blue-700 bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-blue-800 disabled:opacity-60"
        >
          Complete
        </button>
        <button
          type="button"
          disabled={busy || !canAct}
          onClick={() => onAction(companyId, "reject")}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          Reject
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        type="button"
        disabled={busy || !canAct}
        onClick={() => onAction(companyId, "complete")}
        className="rounded-lg border border-blue-700 bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-blue-800 disabled:opacity-60"
      >
        Complete
      </button>
      <button
        type="button"
        disabled={busy || !canAct}
        onClick={() => onAction(companyId, "reject")}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
      >
        Reject
      </button>
    </div>
  )
}
