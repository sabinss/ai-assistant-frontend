import type {
  DistributorCustomer,
  DistributorCustomerDetail,
  DistributorCustomerStatus,
  DistributorSummaryGroupId,
  DistributorSummaryStat,
  DistributorSummaryTone,
} from "./types"

/** API card keys from `distributorSummary.cards`. */
export type DistributorSummaryApiCardKey =
  | "veryHigh"
  | "churnRisk"
  | "salesOpportunities"
  | "dormant"
  | "aiAgentAssigned"
  | "totalCustomers"
  | string

export type DistributorSummaryApiCard = {
  key: DistributorSummaryApiCardKey
  label: string
  count: number
}

export type DistributorSummaryApiCounts = {
  veryHigh?: number
  churnRisk?: number
  salesOpportunities?: number
  dormant?: number
  aiAgentAssigned?: number
  totalCustomers?: number
  [key: string]: number | undefined
}

export type DistributorSummaryApiGroupCustomer = {
  tenant_id?: string
  company_id?: string
  company_name?: string
  opportunity_score?: number
  churn_score?: number
  customer_status?: string
  assigned_to?: string
  last_purchase_days?: number
  [key: string]: unknown
}

export type DistributorSummaryApiCustomer = {
  tenant_id?: string
  company_id?: string
  company_name?: string
  industry?: string
  primary_contact?: string
  contact_role?: string
  contact_email?: string
  contact_phone?: string
  customer_since?: string
  assigned_to?: string
  customer_status?: string
  lifetime_revenue_k_usd?: number
  last_12m_revenue_k_usd?: number
  last_purchase_days?: number
  churn_score?: number
  opportunity_score?: number
  /** Continuous opp score when present (preferred for Opp. UI display). */
  expansion_opp_score?: number
  opp_score?: number
  sentiment_score?: number
  action_detail?: string
  reason?: string
  [key: string]: unknown
}

export type DistributorSummaryApi = {
  cards?: DistributorSummaryApiCard[]
  counts?: DistributorSummaryApiCounts
  groups?: Record<string, DistributorSummaryApiGroupCustomer[]>
  customers?: DistributorSummaryApiCustomer[]
}

const CARD_ORDER: DistributorSummaryApiCardKey[] = [
  "veryHigh",
  "churnRisk",
  "salesOpportunities",
  "dormant",
  "aiAgentAssigned",
  "totalCustomers",
]

const CARD_META: Record<
  string,
  {
    id: DistributorSummaryGroupId
    description: string
    tone: DistributorSummaryTone
    fallbackLabel: string
  }
> = {
  veryHigh: {
    id: "very",
    description: "Customers with urgent open actions",
    tone: "danger",
    fallbackLabel: "Total need Attention",
  },
  churnRisk: {
    id: "risk",
    description: "Churn score 65 or above",
    tone: "danger",
    fallbackLabel: "Churn Risk",
  },
  salesOpportunities: {
    id: "opp",
    description: "Opportunity score greater than 70",
    tone: "success",
    fallbackLabel: "Sales Opportunities",
  },
  dormant: {
    id: "dormant",
    description: "Accounts to reactivate",
    tone: "warning",
    fallbackLabel: "Dormant",
  },
  aiAgentAssigned: {
    id: "aiassigned",
    description: "Accounts assigned to the AI agent",
    tone: "success",
    fallbackLabel: "AI Agent Assigned",
  },
  totalCustomers: {
    id: "all",
    description: "All customers in the system",
    tone: "neutral",
    fallbackLabel: "Total Customers",
  },
}

function toCount(value: number | null | undefined): number {
  if (value == null) return 0
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.floor(n)
}

/**
 * Pull `distributorSummary` from the org dashboard API payload.
 * Accepts either a top-level object or a nested envelope.
 */
export function extractDistributorSummary(
  response: unknown
): DistributorSummaryApi | null {
  if (!response || typeof response !== "object") return null
  const root = response as Record<string, unknown>

  if (root.distributorSummary && typeof root.distributorSummary === "object") {
    return root.distributorSummary as DistributorSummaryApi
  }

  // Some backends wrap under `data`.
  const data = root.data
  if (data && typeof data === "object") {
    const nested = data as Record<string, unknown>
    if (
      nested.distributorSummary &&
      typeof nested.distributorSummary === "object"
    ) {
      return nested.distributorSummary as DistributorSummaryApi
    }
  }

  // Payload itself is the summary (has cards/counts).
  if (Array.isArray(root.cards) || root.counts) {
    return root as DistributorSummaryApi
  }

  return null
}

/**
 * Map `distributorSummary.cards` → Customer summary KPI cards.
 * Falls back to `counts` when a card is missing from the array.
 */
export function mapDistributorSummaryCards(
  summary: DistributorSummaryApi | null | undefined
): DistributorSummaryStat[] {
  const cardsByKey = new Map<string, DistributorSummaryApiCard>()
  for (const card of summary?.cards ?? []) {
    if (card?.key) cardsByKey.set(String(card.key), card)
  }

  const counts = summary?.counts ?? {}

  return CARD_ORDER.map((key) => {
    const meta = CARD_META[key]!
    const apiCard = cardsByKey.get(key)
    const countFromCard = apiCard?.count
    const countFromCounts = counts[key as keyof DistributorSummaryApiCounts]

    return {
      id: meta.id,
      // Keep product copy for Very High card even if API still sends "Very High".
      label:
        key === "veryHigh"
          ? meta.fallbackLabel
          : apiCard?.label?.trim() || meta.fallbackLabel,
      count: toCount(
        countFromCard != null ? countFromCard : countFromCounts
      ),
      description: meta.description,
      tone: meta.tone,
    }
  })
}

/** Total customers from summary cards/counts (for list footer). */
export function mapDistributorTotalCustomers(
  summary: DistributorSummaryApi | null | undefined
): number {
  const totalCard = summary?.cards?.find((c) => c.key === "totalCustomers")
  if (totalCard != null) return toCount(totalCard.count)
  return toCount(summary?.counts?.totalCustomers)
}

function toScore(value: unknown): number {
  if (value == null || value === "") return 0
  const n = typeof value === "number" ? value : Number(String(value).trim())
  if (!Number.isFinite(n)) return 0
  return Math.round(n)
}

/** First present numeric score among API keys (supports snake_case + camelCase). */
function pickScore(
  row: Record<string, unknown>,
  keys: string[]
): number | undefined {
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(row, key)) continue
    const raw = row[key]
    if (raw == null || raw === "") continue
    const n = toScore(raw)
    // Allow explicit 0 from API.
    if (Number.isFinite(Number(raw))) return n
  }
  return undefined
}

/**
 * Opp. label value:
 * prefer continuous `expansion_opp_score` / `opp_score` when present,
 * otherwise `opportunity_score` (may be a 75/100 filter bucket).
 */
function pickOpportunityDisplayScore(row: Record<string, unknown>): number {
  const continuous = pickScore(row, [
    "expansion_opp_score",
    "expansionOppScore",
    "opp_score",
    "oppScore",
  ])
  if (continuous != null) return continuous
  return (
    pickScore(row, ["opportunity_score", "opportunityScore"]) ?? 0
  )
}

/** `38.1` (k USD) → `38100` dollars for currency formatting. */
function kUsdToDollars(value: number | null | undefined): number {
  if (value == null) return 0
  const n = Number(value)
  if (!Number.isFinite(n)) return 0
  return Math.round(n * 1000)
}

function mapCustomerStatus(
  value: string | null | undefined
): DistributorCustomerStatus {
  const raw = (value ?? "").trim().toLowerCase()
  if (raw === "at risk" || raw === "at_risk" || raw === "atrisk") {
    return "At risk"
  }
  if (raw === "dormant" || raw === "inactive") return "Dormant"
  return "Active"
}

function mapApiCustomerRow(
  row: DistributorSummaryApiCustomer,
  index = 0
): DistributorCustomer {
  const companyId = String(row.company_id ?? "").trim()
  const id = companyId || `api-customer-${index}`
  const raw = row as Record<string, unknown>
  const opportunityScore =
    pickScore(raw, ["opportunity_score", "opportunityScore"]) ?? 0
  const opportunityScoreDisplay = pickOpportunityDisplayScore(raw)

  return {
    id,
    companyName: String(row.company_name ?? "Unknown company").trim(),
    customerType: String(row.industry ?? "").trim(),
    primaryContact: String(row.primary_contact ?? "").trim(),
    contactRole: String(row.contact_role ?? "").trim() || undefined,
    email: String(row.contact_email ?? "").trim() || undefined,
    phone: String(row.contact_phone ?? "").trim() || undefined,
    customerSince: String(row.customer_since ?? "").trim() || undefined,
    tenantId: String(row.tenant_id ?? "").trim() || undefined,
    assignedTo: String(row.assigned_to ?? "Unassigned").trim() || "Unassigned",
    status: mapCustomerStatus(row.customer_status),
    lifetimeRevenue: kUsdToDollars(row.lifetime_revenue_k_usd),
    yearRevenue: kUsdToDollars(row.last_12m_revenue_k_usd),
    yearGrowthPct: null,
    daysSinceOrder: toCount(row.last_purchase_days),
    usualCycleDays: 0,
    churnScore:
      pickScore(raw, ["churn_score", "churnScore", "churn_risk_score"]) ?? 0,
    opportunityScore,
    opportunityScoreDisplay,
    sentimentScore:
      pickScore(raw, ["sentiment_score", "sentimentScore"]) ?? 0,
    outstandingBalance: 0,
    whyAttention: String(raw.reason ?? row.reason ?? "").trim(),
    recommendedNext: "",
    attentionReason: "",
    recentActivity: [],
    actionDetail: String(row.action_detail ?? "").trim() || undefined,
    reason: String(raw.reason ?? row.reason ?? "").trim() || undefined,
  }
}

/**
 * Map `distributorSummary.customers` → Customer Dashboard rows.
 */
export function mapDistributorCustomers(
  summary: DistributorSummaryApi | null | undefined
): DistributorCustomer[] {
  const rows = summary?.customers
  if (!Array.isArray(rows) || rows.length === 0) return []
  return rows.map((row, index) => mapApiCustomerRow(row, index))
}

function isCustomerDetailRow(
  value: unknown
): value is DistributorSummaryApiCustomer {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false
  const row = value as Record<string, unknown>
  return (
    row.company_id != null ||
    row.company_name != null ||
    row.primary_contact != null
  )
}

/**
 * Normalize distributor customer-detail API payloads into a single customer row.
 * Supports:
 * - `[ { company_id, ... } ]`
 * - `{ company_id, ... }`
 * - `{ data: [...] | {...} }`
 * - `{ customer: {...} }` / `{ result: ... }` / `{ payload: ... }`
 */
export function extractDistributorCustomerDetailRow(
  response: unknown
): DistributorSummaryApiCustomer | null {
  if (response == null) return null

  if (Array.isArray(response)) {
    const first = response.find(isCustomerDetailRow)
    return first ?? null
  }

  if (typeof response !== "object") return null

  if (isCustomerDetailRow(response)) {
    return response
  }

  const root = response as Record<string, unknown>
  const nestedKeys = [
    "data",
    "customer",
    "result",
    "payload",
    "distributorCustomer",
    "company",
  ]

  for (const key of nestedKeys) {
    const nested = root[key]
    if (Array.isArray(nested)) {
      const first = nested.find(isCustomerDetailRow)
      if (first) return first
    }
    if (isCustomerDetailRow(nested)) return nested
  }

  return null
}

function toCustomerDetailView(
  row: DistributorSummaryApiCustomer
): DistributorCustomerDetail {
  const customer = mapApiCustomerRow(row)
  const contactRole = String(row.contact_role ?? "").trim()
  const email = String(row.contact_email ?? "").trim()
  const phone = String(row.contact_phone ?? "").trim()
  const customerSince = String(row.customer_since ?? "").trim()
  const primaryName = customer.primaryContact

  return {
    customer,
    customerSince,
    contactRole,
    email,
    phone,
    attentionLabel: "",
    contacts: primaryName
      ? [
          {
            id: `${customer.id}_primary`,
            name: primaryName,
            role: contactRole || "Primary contact",
            email,
            phone,
            primary: true,
          },
        ]
      : [],
    actions: [],
    messages: {
      texts: [],
      emails: [],
      whatsapp: [],
      calls: [],
    },
  }
}

/**
 * Map GET `/organization/dashboard/data/distributor?company_id=...` response
 * → Customer Detail view model.
 */
export function mapDistributorCustomerDetailFromApi(
  response: unknown
): DistributorCustomerDetail | null {
  try {
    const row = extractDistributorCustomerDetailRow(response)
    if (!row) return null
    return toCustomerDetailView(row)
  } catch (err) {
    console.error(
      "[mapDistributorCustomerDetailFromApi] Failed to map detail response",
      err,
      response
    )
    return null
  }
}

/** Build detail view from an already-mapped list customer (offline fallback). */
export function mapDistributorCustomerDetailFromListCustomer(
  customer: DistributorCustomer
): DistributorCustomerDetail {
  return {
    customer,
    customerSince: customer.customerSince ?? "",
    contactRole: customer.contactRole ?? "",
    email: customer.email ?? "",
    phone: customer.phone ?? "",
    attentionLabel: "",
    contacts: customer.primaryContact
      ? [
          {
            id: `${customer.id}_primary`,
            name: customer.primaryContact,
            role: customer.contactRole || "Primary contact",
            email: customer.email ?? "",
            phone: customer.phone ?? "",
            primary: true,
          },
        ]
      : [],
    actions: [],
    messages: {
      texts: [],
      emails: [],
      whatsapp: [],
      calls: [],
    },
  }
}

const GROUP_KEY_TO_ID: Record<string, DistributorSummaryGroupId> = {
  veryHigh: "very",
  churnRisk: "risk",
  salesOpportunities: "opp",
  dormant: "dormant",
  aiAgentAssigned: "aiassigned",
}

/**
 * Map `distributorSummary.groups` → company_id lists keyed by summary card id.
 */
export function mapDistributorSummaryGroupMemberIds(
  summary: DistributorSummaryApi | null | undefined
): Partial<Record<DistributorSummaryGroupId, string[]>> {
  const groups = summary?.groups
  if (!groups || typeof groups !== "object") return {}

  const result: Partial<Record<DistributorSummaryGroupId, string[]>> = {}

  for (const [apiKey, members] of Object.entries(groups)) {
    const groupId = GROUP_KEY_TO_ID[apiKey]
    if (!groupId || !Array.isArray(members)) continue
    result[groupId] = members
      .map((m) => String(m?.company_id ?? "").trim())
      .filter(Boolean)
  }

  return result
}
