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
  /** From API `action_id` — posted with the status update. */
  actionId?: string | null
  busy?: boolean
  onAction: (
    companyId: string,
    op: InlineActionOp,
    actionId?: string
  ) => void
}

export default function CustomerInlineActions({
  action,
  customerId,
  actionStatus,
  actionId,
  busy = false,
  onAction,
}: CustomerInlineActionsProps) {
  // Status API expects company_id + action_id for the row.
  const companyId = customerId || action?.customerId || ""
  // Prefer API row action_id; fall back to local action.id only if needed.
  const resolvedActionId = String(actionId || action?.id || "").trim()
  const canAct = Boolean(companyId) && Boolean(resolvedActionId)

  // Complete/Reject ONLY when action_status is Pending or Pending approval.
  if (!isPendingActionStatus(actionStatus)) {
    return null
  }

  return (
    <div className="flex flex-wrap gap-1.5">
      <button
        type="button"
        disabled={busy || !canAct}
        onClick={() => onAction(companyId, "complete", resolvedActionId)}
        className="rounded-lg border border-blue-700 bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-blue-800 disabled:opacity-60"
      >
        Complete
      </button>
      <button
        type="button"
        disabled={busy || !canAct}
        onClick={() => onAction(companyId, "reject", resolvedActionId)}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
      >
        Reject
      </button>
    </div>
  )
}
