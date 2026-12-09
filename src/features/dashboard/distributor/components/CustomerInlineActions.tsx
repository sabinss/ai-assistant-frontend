import type { DistributorAction } from "../types"
import { isOpenAction } from "../data/sampleCustomerWorkspace"

export type InlineActionOp = "complete" | "snooze" | "reject" | "resume"

type CustomerInlineActionsProps = {
  action: DistributorAction | null
  busy?: boolean
  onAction: (actionId: string, op: InlineActionOp) => void
}

export default function CustomerInlineActions({
  action,
  busy = false,
  onAction,
}: CustomerInlineActionsProps) {
  if (!action || !isOpenAction(action.status)) {
    return <span className="text-sm text-slate-400">No pending action</span>
  }

  if (action.status === "Snoozed") {
    return (
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={() => onAction(action.id, "resume")}
          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          Resume
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onAction(action.id, "reject")}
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
        disabled={busy}
        onClick={() => onAction(action.id, "complete")}
        className="rounded-lg border border-blue-700 bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white shadow-sm hover:bg-blue-800 disabled:opacity-60"
      >
        {action.status === "Approval" ? "Approve" : "Complete"}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onAction(action.id, "snooze")}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
      >
        Snooze
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={() => onAction(action.id, "reject")}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
      >
        Reject
      </button>
    </div>
  )
}
