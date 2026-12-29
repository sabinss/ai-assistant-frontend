import type { DistributorCustomerDetail } from "../types"
import {
  SCORE_TONE_CLASS,
  formatCompactCurrency,
  formatCurrency,
  scoreTone,
} from "../utils/format"

type CustomerDetailDetailsTabProps = {
  detail: DistributorCustomerDetail
  onOpenConversation: () => void
}

function Field({ label, value }: { label: string; value: string }) {
  if (!value.trim()) return null
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-900">
        {value}
      </p>
    </div>
  )
}

function MetricCard({
  label,
  value,
  sub,
  toneClass,
}: {
  label: string
  value: string
  sub?: string
  toneClass?: string
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
        {value}
      </p>
      {sub ? (
        <p className={`mt-1 text-sm ${toneClass ?? "text-slate-500"}`}>{sub}</p>
      ) : null}
    </div>
  )
}

function ScoreRing({
  value,
  label,
  inverted = false,
}: {
  value: number
  label: string
  inverted?: boolean
}) {
  const tone = scoreTone(value, inverted)
  const stroke =
    tone === "good" ? "#047857" : tone === "bad" ? "#be123c" : "#b45309"
  const dash = (value / 100) * 251.3

  return (
    <div className="text-center">
      <svg width="96" height="96" viewBox="0 0 100 100" className="mx-auto">
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="10"
        />
        <circle
          cx="50"
          cy="50"
          r="40"
          fill="none"
          stroke={stroke}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} 251.3`}
          transform="rotate(-90 50 50)"
        />
        <text
          x="50"
          y="56"
          textAnchor="middle"
          fontSize="26"
          fontWeight="700"
          fill="currentColor"
        >
          {value}
        </text>
      </svg>
      <p className={`mt-1 text-sm ${SCORE_TONE_CLASS[tone]}`}>{label}</p>
    </div>
  )
}

export default function CustomerDetailDetailsTab({
  detail,
  onOpenConversation,
}: CustomerDetailDetailsTabProps) {
  const { customer } = detail
  const showAttention =
    Boolean(detail.attentionLabel?.trim()) ||
    Boolean(customer.recommendedNext?.trim())
  const showGrowth =
    customer.yearGrowthPct != null && Number.isFinite(customer.yearGrowthPct)
  const showUsualCycle = customer.usualCycleDays > 0
  const showInsight =
    Boolean(customer.whyAttention?.trim()) ||
    Boolean(customer.recommendedNext?.trim())
  const showActivity = customer.recentActivity.length > 0

  return (
    <div className="space-y-4">
      {showAttention ? (
        <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            {detail.attentionLabel?.trim() ? (
              <p className="text-sm font-semibold text-amber-800">
                {detail.attentionLabel}
              </p>
            ) : null}
            {customer.recommendedNext?.trim() ? (
              <p className="mt-1 text-sm text-slate-700">
                {customer.recommendedNext}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onOpenConversation}
            className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
          >
            View conversation
          </button>
        </div>
      ) : null}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="text-base font-semibold text-slate-900">
          Customer details
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Company name" value={customer.companyName} />
          <Field
            label="Industry / customer type"
            value={customer.customerType}
          />
          <Field label="Primary contact" value={customer.primaryContact} />
          <Field label="Contact role" value={detail.contactRole} />
          <Field label="Email" value={detail.email} />
          <Field label="Phone" value={detail.phone} />
          <Field label="Customer since" value={detail.customerSince} />
          <Field label="Assigned to" value={customer.assignedTo} />
          <Field label="Customer status" value={customer.status} />
          {customer.outstandingBalance > 0 ? (
            <Field
              label="Outstanding balance"
              value={formatCurrency(customer.outstandingBalance)}
            />
          ) : null}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard
          label="Lifetime revenue"
          value={formatCompactCurrency(customer.lifetimeRevenue)}
        />
        <MetricCard
          label="Last 12 months revenue"
          value={formatCompactCurrency(customer.yearRevenue)}
          sub={
            showGrowth
              ? `${(customer.yearGrowthPct ?? 0) > 0 ? "+" : ""}${customer.yearGrowthPct}%`
              : undefined
          }
          toneClass={
            showGrowth
              ? (customer.yearGrowthPct ?? 0) >= 0
                ? "text-emerald-700"
                : "text-rose-700"
              : undefined
          }
        />
        <MetricCard
          label="Last purchase"
          value={`${customer.daysSinceOrder} days`}
          sub={
            showUsualCycle
              ? `Usual cycle: ${customer.usualCycleDays} days`
              : undefined
          }
        />
        {customer.outstandingBalance > 0 ? (
          <MetricCard
            label="Outstanding balance"
            value={formatCurrency(customer.outstandingBalance)}
          />
        ) : null}
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="text-base font-semibold text-slate-900">
          Customer scores
        </h2>
        <div className="mt-4 flex flex-wrap justify-around gap-4">
          <ScoreRing value={customer.churnScore} label="Churn" inverted />
          <ScoreRing
            value={customer.opportunityScoreDisplay ?? customer.opportunityScore}
            label="Opportunity"
          />
          <ScoreRing value={customer.sentimentScore} label="Sentiment" />
        </div>
      </section>

      {showInsight ? (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-base font-semibold text-slate-900">
            AI insight and next best action
          </h2>
          {customer.whyAttention?.trim() ? (
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {customer.whyAttention}
            </p>
          ) : null}
          {customer.recommendedNext?.trim() ? (
            <p className="mt-3 text-sm text-slate-800">
              <span className="font-semibold">Recommended:</span>{" "}
              {customer.recommendedNext}
            </p>
          ) : null}
        </section>
      ) : null}

      {showActivity ? (
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Recent activity
          </h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-slate-700">
            {customer.recentActivity.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  )
}
