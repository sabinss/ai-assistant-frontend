"use client"

import { useMemo, useState } from "react"
import type {
  DistributorAiBarItem,
  DistributorAiPerformanceData,
  DistributorAiPeriod,
} from "../types"
import CustomerWorkspaceHeader from "./CustomerWorkspaceHeader"

type AiAgentPerformanceProps = {
  data: DistributorAiPerformanceData
}

function formatAiMoney(cents: number): string {
  return `$${(cents / 100).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`
}

function formatAiNum(n: number): string {
  return n.toLocaleString("en-US")
}

function KpiCard({
  label,
  value,
  sub,
  tone = "neutral",
}: {
  label: string
  value: string
  sub?: string
  tone?: "success" | "neutral"
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p
        className={[
          "mt-1 text-2xl font-semibold tracking-tight sm:text-3xl",
          tone === "success" ? "text-emerald-700" : "text-slate-900",
        ].join(" ")}
      >
        {value}
      </p>
      {sub ? <p className="mt-1 text-sm text-slate-500">{sub}</p> : null}
    </div>
  )
}

function ActivityBars({
  title,
  totalLabel,
  items,
}: {
  title: string
  totalLabel: string
  items: DistributorAiBarItem[]
}) {
  const max = Math.max(...items.map((item) => item.value), 1)

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{totalLabel}</p>
      <div className="mt-4 space-y-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="grid grid-cols-[minmax(0,150px)_minmax(0,1fr)_56px] items-center gap-2.5 text-sm sm:grid-cols-[minmax(0,180px)_minmax(0,1fr)_64px]"
          >
            <span className="truncate text-slate-700">{item.label}</span>
            <div className="h-2.5 overflow-hidden rounded-full bg-blue-50">
              <div
                className="h-full rounded-full bg-blue-700"
                style={{ width: `${(item.value / max) * 100}%` }}
              />
            </div>
            <span className="text-right font-semibold text-slate-900">
              {formatAiNum(item.value)}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function AiAgentPerformance({ data }: AiAgentPerformanceProps) {
  const [period, setPeriod] = useState<DistributorAiPeriod>("This Month")

  const summary = useMemo(
    () => data.periods.find((p) => p.period === period) ?? data.periods[0]!,
    [data.periods, period]
  )

  return (
    <div className="w-full py-4 pl-1 pr-4 sm:pr-6">
      <CustomerWorkspaceHeader
        title={data.title}
        subtitle={data.subtitle}
        orgName={data.orgName}
        updatedLabel={data.updatedLabel}
      />

      <div className="mt-5 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm sm:px-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">Date range</p>
            <p className="mt-0.5 text-sm text-slate-500" aria-live="polite">
              {summary.rangeLabel}
            </p>
          </div>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="AI performance date filter"
          >
            {data.periods.map((item) => {
              const active = item.period === period
              return (
                <button
                  key={item.period}
                  type="button"
                  onClick={() => setPeriod(item.period)}
                  aria-pressed={active}
                  className={[
                    "rounded-full px-3.5 py-1.5 text-sm font-medium transition",
                    active
                      ? "bg-blue-700 text-white shadow-sm"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
                  ].join(" ")}
                >
                  {item.period}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <KpiCard
          label="AI-attributed revenue"
          value={formatAiMoney(summary.revenueCents)}
          tone="success"
        />
        <KpiCard
          label="Customers with AI-attributed revenue"
          value={formatAiNum(summary.revenueCustomerCount)}
          sub="Unique purchasing customers"
          tone="success"
        />
        <KpiCard
          label="Opportunities identified"
          value={formatAiNum(summary.opportunities)}
        />
        <KpiCard
          label="Actions completed by AI"
          value={formatAiNum(summary.actionsCompleted)}
        />
        <KpiCard
          label="Unassigned accounts covered"
          value={`${summary.unassignedCovered} / ${summary.unassignedTotal}`}
          sub="Unique accounts in selected period"
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ActivityBars
          title="AI activities by communication channel"
          totalLabel={`Total communication activities: ${formatAiNum(summary.actionsCompleted)} · ${summary.period}`}
          items={summary.channels}
        />
        <ActivityBars
          title="AI activities by action type"
          totalLabel={`Total actions completed: ${formatAiNum(summary.actionsCompleted)} · ${summary.period}`}
          items={summary.actionTypes}
        />
      </div>
      {/* 
      <p className="mt-4 text-xs text-slate-500">
        Demo data as of {data.asOfLabel}. All periods are to date; weeks start
        on Monday. Historical records and customer-level revenue attribution are
        synthetic — replace the mock API with live analytics when ready.
      </p> */}
    </div>
  )
}
