import type {
  DistributorAiPerformanceData,
  DistributorAiPeriod,
  DistributorAiPeriodSummary,
} from "../types"
import { sampleCustomerWorkspaceData } from "./sampleCustomerWorkspace"

const AI_CHANNELS = [
  "Email",
  "SMS / text messages",
  "Phone calls",
  "WhatsApp",
] as const

const AI_TYPES = [
  "Sales follow-ups",
  "Quotations sent",
  "Product recommendations",
  "Customer query replies",
  "Payment reminders",
  "Reorder reminders",
  "Reactivation outreach",
  "Stock & delivery updates",
  "Sample coordination",
] as const

const AI_AS_OF = new Date(Date.UTC(2026, 11, 3))
const DAY_MS = 86_400_000
const BASE_CHANNELS = [100, 42, 72, 70]
const BASE_TYPES = [64, 45, 38, 32, 25, 25, 20, 20, 15]

type DailyRecord = {
  date: Date
  revenue: number
  profit: number
  opps: number
  reactivated: number
  minutes: number
  actions: number
  channels: number[]
  types: number[]
  accounts: number[]
  attributedSales: { customerId: number; amount: number }[]
}

function aiSplit(total: number, days: number, offset = 0): number[] {
  return Array.from({ length: days }, (_, i) => {
    const base = Math.floor(total / days)
    const extra = (i + offset) % days < total % days ? 1 : 0
    return base + extra
  })
}

function aiScaled(weights: number[], total: number): number[] {
  const sum = weights.reduce((a, b) => a + b, 0)
  const raw = weights.map((w) => (w * total) / sum)
  const out = raw.map(Math.floor)
  let left = total - out.reduce((a, b) => a + b, 0)
  const order = raw
    .map((x, i) => i)
    .sort((a, b) => raw[b]! - out[b]! - (raw[a]! - out[a]!) || a - b)
  for (let i = 0; i < left; i++) out[order[i]!]!++
  return out
}

function buildDaily(): DailyRecord[] {
  const aiDaily: DailyRecord[] = []

  for (let m = 0; m <= 11; m++) {
    const days =
      m === 11 ? 3 : new Date(Date.UTC(2026, m + 1, 0)).getUTCDate()
    const totals =
      m === 11
        ? [8_650_000, 2_335_500, 46, 12, 284, 6_720, 58]
        : [
            4_800_000 + m * 310_000,
            Math.round((4_800_000 + m * 310_000) * 0.27),
            25 + m * 2,
            5 + (m % 7),
            180 + m * 11,
            (180 + m * 11) * 24,
            40 + m,
          ]
    const [revenue, profit, opps, reactivated, actions, minutes, covered] =
      totals as number[]
    const dailyCounts = aiSplit(actions!, days, m)
    const channelList = aiScaled(BASE_CHANNELS, actions!).flatMap((n, i) =>
      Array(n).fill(i)
    )
    const typeList = aiScaled(BASE_TYPES, actions!).flatMap((n, i) =>
      Array(n).fill(i)
    )

    let seed = 2026 + m
    for (const list of [channelList, typeList]) {
      for (let i = list.length - 1; i > 0; i--) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
        const j = seed % (i + 1)
        ;[list[i], list[j]] = [list[j]!, list[i]!]
      }
    }

    const measures = [revenue!, profit!, opps!, reactivated!, minutes!].map(
      (v, i) => aiSplit(v, days, m + i)
    )
    const coverage = Array.from(
      { length: covered! },
      (_, i) => ((i + m * 7) % 64) + 1
    )
    const revenueCustomerCount = m === 11 ? 28 : 15 + m
    const revenueCustomers = Array.from(
      { length: revenueCustomerCount },
      (_, i) => ((i + m * 5) % 240) + 1
    )

    let pos = 0
    for (let d = 0; d < days; d++) {
      const channels = AI_CHANNELS.map(() => 0)
      const types = AI_TYPES.map(() => 0)
      for (let i = 0; i < dailyCounts[d]!; i++, pos++) {
        channels[channelList[pos]!]!++
        types[typeList[pos]!]!++
      }
      const customerIds = revenueCustomers.filter((_, i) => i % days === d)
      if (!customerIds.length) {
        customerIds.push(revenueCustomers[d % revenueCustomers.length]!)
      }
      const revenueShares = aiSplit(measures[0]![d]!, customerIds.length, d)
      const attributedSales = customerIds.map((customerId, i) => ({
        customerId,
        amount: revenueShares[i]!,
      }))

      aiDaily.push({
        attributedSales,
        date: new Date(Date.UTC(2026, m, d + 1)),
        revenue: measures[0]![d]!,
        profit: measures[1]![d]!,
        opps: measures[2]![d]!,
        reactivated: measures[3]![d]!,
        minutes: measures[4]![d]!,
        actions: dailyCounts[d]!,
        channels,
        types,
        accounts: coverage.filter((_, i) => i % days === d),
      })
    }
  }

  return aiDaily
}

function aiRange(period: DistributorAiPeriod): { start: Date; end: Date } {
  const y = AI_AS_OF.getUTCFullYear()
  const m = AI_AS_OF.getUTCMonth()
  let start: Date
  if (period === "This Year") start = new Date(Date.UTC(y, 0, 1))
  else if (period === "This Quarter")
    start = new Date(Date.UTC(y, Math.floor(m / 3) * 3, 1))
  else if (period === "This Week")
    start = new Date(+AI_AS_OF - ((AI_AS_OF.getUTCDay() + 6) % 7) * DAY_MS)
  else start = new Date(Date.UTC(y, m, 1))
  return { start, end: AI_AS_OF }
}

function formatAiDate(d: Date): string {
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  })
}

function summarize(
  period: DistributorAiPeriod,
  daily: DailyRecord[]
): DistributorAiPeriodSummary {
  const { start, end } = aiRange(period)
  const out = {
    revenue: 0,
    opps: 0,
    actions: 0,
    channels: AI_CHANNELS.map(() => 0),
    types: AI_TYPES.map(() => 0),
    accounts: new Set<number>(),
    revenueCustomers: new Set<number>(),
  }

  for (const d of daily.filter((row) => row.date >= start && row.date <= end)) {
    out.opps += d.opps
    out.actions += d.actions
    for (const sale of d.attributedSales) {
      out.revenue += sale.amount
      if (sale.amount > 0) out.revenueCustomers.add(sale.customerId)
    }
    d.channels.forEach((v, i) => {
      out.channels[i]! += v
    })
    d.types.forEach((v, i) => {
      out.types[i]! += v
    })
    d.accounts.forEach((a) => out.accounts.add(a))
  }

  return {
    period,
    rangeLabel: `${formatAiDate(start)} – ${formatAiDate(end)}`,
    revenueCents: out.revenue,
    revenueCustomerCount: out.revenueCustomers.size,
    opportunities: out.opps,
    actionsCompleted: out.actions,
    unassignedCovered: out.accounts.size,
    unassignedTotal: 64,
    channels: AI_CHANNELS.map((label, i) => ({
      label,
      value: out.channels[i]!,
    })),
    actionTypes: AI_TYPES.map((label, i) => ({
      label,
      value: out.types[i]!,
    })),
  }
}

const PERIODS: DistributorAiPeriod[] = [
  "This Year",
  "This Quarter",
  "This Month",
  "This Week",
]

const daily = buildDaily()

/** Fixed demo KPIs when "This Week" is selected. */
const THIS_WEEK_KPI_OVERRIDE: Pick<
  DistributorAiPeriodSummary,
  | "revenueCents"
  | "revenueCustomerCount"
  | "opportunities"
  | "actionsCompleted"
> = {
  // formatAiMoney divides by 100 → $20,000
  revenueCents: 2_000_000,
  revenueCustomerCount: 10,
  opportunities: 21,
  actionsCompleted: 100,
}

/**
 * AI Agent Performance payload (synthetic, matches HTML demo generator).
 * Replace via mock API → real analytics endpoint later.
 */
export const sampleAiPerformanceData: DistributorAiPerformanceData = {
  title: "AI Agent Performance",
  subtitle: "Track the business value and activities of the AI agent",
  orgName: sampleCustomerWorkspaceData.orgName,
  updatedLabel: sampleCustomerWorkspaceData.updatedLabel,
  asOfLabel: formatAiDate(AI_AS_OF),
  periods: PERIODS.map((period) => {
    const summary = summarize(period, daily)
    if (period !== "This Week") return summary
    return {
      ...summary,
      ...THIS_WEEK_KPI_OVERRIDE,
    }
  }),
}
