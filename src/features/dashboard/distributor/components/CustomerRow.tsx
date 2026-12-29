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

export const CUSTOMER_ROW_GRID_CLASS =
  "grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1.4fr)_minmax(0,1.1fr)_minmax(0,0.7fr)_minmax(0,0.9fr)] lg:items-start lg:gap-4"

const PRIORITY_LABEL = {
  very_high: "Very High",
  high: "High",
  normal: "Normal",
} as const

/** Soft tone for API category tags under the score row. */
function categoryPillTone(
  tag: string
): "default" | "danger" | "warning" | "success" {
  const t = tag.toLowerCase()
  if (
    t.includes("slowing") ||
    t.includes("churn") ||
    t.includes("at risk") ||
    t.includes("dormant")
  ) {
    return "warning"
  }
  if (
    t.includes("cross-sell") ||
    t.includes("upsell") ||
    t.includes("opportunity") ||
    t.includes("repeat") ||
    t.includes("replenishment")
  ) {
    return "success"
  }
  return "default"
}

type CustomerRowProps = {
  customer: DistributorCustomer
  actions: DistributorAction[]
  busyActionId?: string | null
  onInlineAction: (
    companyId: string,
    op: InlineActionOp,
    actionId?: string
  ) => void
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

  return (
    <article
      className={`${CUSTOMER_ROW_GRID_CLASS} border-b border-slate-100 px-4 py-5 last:border-b-0 lg:px-5`}
    >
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
        {customer.categories && customer.categories.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {customer.categories.map((tag) => (
              <CustomerPill
                key={tag}
                label={tag}
                tone={categoryPillTone(tag)}
              />
            ))}
          </div>
        ) : null}
      </div>

      <div className="min-w-0">
        {hasWhy ? (
          <p className="text-sm leading-relaxed text-slate-700">
            {customer.whyAttention}
          </p>
        ) : (
          <p className="text-sm font-medium text-slate-500">Purchase activity</p>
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
        {hasNextOpenAction ? (
          <>
            <p className="text-sm font-semibold text-slate-900">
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
          <p className="text-sm font-medium text-slate-500">No open actions</p>
        )}
      </div>

      <div className="min-w-0">
        <p className="text-sm font-semibold text-slate-900">
          {customer.assignedTo}
        </p>
        {next && next.assignedTo !== customer.assignedTo ? (
          <p className="mt-1 text-xs text-slate-500">
            Action: {next.assignedTo}
          </p>
        ) : null}
      </div>

      <div className="min-w-0">
        <CustomerInlineActions
          action={next ?? null}
          customerId={customer.id}
          actionStatus={customer.actionStatus}
          actionId={customer.actionId}
          busy={Boolean(
            busyActionId &&
              (busyActionId === next?.id ||
                busyActionId === customer.id ||
                busyActionId === customer.actionId)
          )}
          onAction={onInlineAction}
        />
      </div>
    </article>
  )
}
