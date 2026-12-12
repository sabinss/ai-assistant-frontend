import type { DistributorAction, DistributorCustomer } from "../types"
import { isOpenAction } from "../data/sampleCustomerWorkspace"
import { resolveCustomerPriority } from "../utils/customerFilters"
import {
  SCORE_TONE_CLASS,
  formatCurrency,
  scoreTone,
} from "../utils/format"
import CustomerInlineActions, {
  type InlineActionOp,
} from "./CustomerInlineActions"
import CustomerPill from "./CustomerPill"

const PRIORITY_LABEL = {
  very_high: "Very High",
  high: "High",
  normal: "Normal",
} as const

type CustomerRowProps = {
  customer: DistributorCustomer
  actions: DistributorAction[]
  busyActionId?: string | null
  onInlineAction: (actionId: string, op: InlineActionOp) => void
  onOpenDetails?: (customerId: string) => void
}

export default function CustomerRow({
  customer,
  actions,
  busyActionId,
  onInlineAction,
  onOpenDetails,
}: CustomerRowProps) {
  const priority = resolveCustomerPriority(customer)
  const openActions = actions
    .filter((a) => isOpenAction(a.status))
    .sort((a, b) => {
      const overdue = Number(b.due === "Overdue") - Number(a.due === "Overdue")
      if (overdue) return overdue
      const order = ["Critical", "High", "Medium", "Low"]
      return order.indexOf(a.priority) - order.indexOf(b.priority)
    })
  const next = openActions.find((a) => a.status !== "Snoozed") ?? openActions[0]
  const actionDetail = customer.actionDetail?.trim() || ""
  const opportunityDisplay =
    customer.opportunityScoreDisplay ?? customer.opportunityScore
  const statusTone =
    customer.status === "At risk"
      ? "danger"
      : customer.status === "Active"
        ? "success"
        : "warning"
  const hasWhy = Boolean(customer.whyAttention?.trim())
  const hasAttentionReason = Boolean(customer.attentionReason?.trim())
  const showGrowth =
    customer.yearGrowthPct != null && Number.isFinite(customer.yearGrowthPct)
  const hasNextOpenAction = Boolean(actionDetail) || Boolean(next)

  const reasonText =
    customer.reason?.trim() ||
    customer.whyAttention?.trim() ||
    next?.reason?.trim() ||
    ""

  return (
    <article className="grid grid-cols-1 gap-4 border-b border-slate-100 px-4 py-5 last:border-b-0 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.65fr)_minmax(0,1fr)_minmax(0,0.85fr)] lg:items-start lg:gap-4 lg:px-5">
      <div className="min-w-0">
        <button
          type="button"
          onClick={() => onOpenDetails?.(customer.id)}
          className="text-left text-base font-semibold text-blue-700 hover:underline"
        >
          {customer.companyName}
        </button>
        <p className="mt-0.5 text-sm text-slate-500">
          {[customer.customerType, customer.primaryContact]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {openActions.length > 0 ? (
            <CustomerPill
              label={PRIORITY_LABEL[priority]}
              tone={priority === "very_high" ? "danger" : "warning"}
            />
          ) : null}
          <CustomerPill label={customer.status} tone={statusTone} />
          {hasAttentionReason ? (
            <CustomerPill label={customer.attentionReason} />
          ) : null}
        </div>
        <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium">
          <span className={SCORE_TONE_CLASS[scoreTone(customer.churnScore, true)]}>
            Churn {customer.churnScore}
          </span>
          <span className={SCORE_TONE_CLASS[scoreTone(opportunityDisplay)]}>
            Opp. {opportunityDisplay}
          </span>
          <span
            className={SCORE_TONE_CLASS[scoreTone(customer.sentimentScore)]}
          >
            Sentiment {customer.sentimentScore}
          </span>
        </div>
      </div>

      <div className="min-w-0">
        {hasWhy ? (
          <>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Why this customer needs attention
            </p>
            <p className="mt-1 text-sm leading-relaxed text-slate-700">
              {customer.whyAttention}
            </p>
          </>
        ) : (
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Purchase activity
          </p>
        )}
        <p className={`${hasWhy ? "mt-2" : "mt-1"} text-sm text-slate-700`}>
          Last order {customer.daysSinceOrder} days ago
        </p>
        <p className="mt-1 text-sm text-slate-500">
          12-month revenue {formatCurrency(customer.yearRevenue)}
          {showGrowth ? (
            <>
              {" "}
              <span
                className={
                  (customer.yearGrowthPct ?? 0) >= 0
                    ? "text-emerald-700"
                    : "text-rose-700"
                }
              >
                ({(customer.yearGrowthPct ?? 0) > 0 ? "+" : ""}
                {customer.yearGrowthPct}%)
              </span>
            </>
          ) : null}
        </p>
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Next open action
        </p>
        {hasNextOpenAction ? (
          <>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {actionDetail || next?.title}
            </p>
            {!actionDetail && next?.reason ? (
              <p className="mt-1 text-sm text-slate-500">{next.reason}</p>
            ) : null}
            {next ? (
              <>
                <div className="mt-2">
                  <CustomerPill
                    label={`${next.due} · ${next.status}`}
                    tone={next.due === "Overdue" ? "danger" : "warning"}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {openActions.length} open · {actions.length} total
                </p>
              </>
            ) : null}
          </>
        ) : (
          <p className="mt-1 text-sm font-medium text-slate-500">
            No open actions
          </p>
        )}
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Assigned to
        </p>
        <p className="mt-1 text-sm font-semibold text-slate-900">
          {customer.assignedTo}
        </p>
        {next && next.assignedTo !== customer.assignedTo ? (
          <p className="mt-1 text-xs text-slate-500">
            Action: {next.assignedTo}
          </p>
        ) : null}
      </div>

      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Reason
        </p>
        {reasonText ? (
          <p className="mt-1 text-sm leading-relaxed text-slate-700">
            {reasonText}
          </p>
        ) : (
          <p className="mt-1 text-sm font-medium text-slate-500">—</p>
        )}
      </div>

      <div className="min-w-0">
        <CustomerInlineActions
          action={next ?? null}
          customerId={customer.id}
          busy={Boolean(
            busyActionId &&
              (busyActionId === next?.id || busyActionId === customer.id)
          )}
          onAction={onInlineAction}
        />
      </div>
    </article>
  )
}
