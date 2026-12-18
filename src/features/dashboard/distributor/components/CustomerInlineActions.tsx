import { isPendingActionStatus } from "../utils/customerFilters"
import type { DistributorAction } from "../types"

export type InlineActionOp = "complete" | "snooze" | "reject" | "resume"

type CustomerInlineActionsProps = {
  action: DistributorAction | null
  /** Company id used when posting Complete/Reject. */
  customerId?: string
  /**
   * From API `action_status`. Buttons show ONLY when this is
   * "Pending" or "Pending approval" (case-insensitive).
   */
  actionStatus?: string | null
  busy?: boolean
  onAction: (actionId: string, op: InlineActionOp) => void
}

export default function CustomerInlineActions({
  action,
  customerId,
  actionStatus,
  busy = false,
  onAction,
}: CustomerInlineActionsProps) {
  // Status API expects company_id for the row.
  const companyId = customerId || action?.customerId || ""
  const canAct = Boolean(companyId)

  // Complete/Reject ONLY when action_status is Pending or Pending approval.
  if (!isPendingActionStatus(actionStatus)) {
    return null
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
