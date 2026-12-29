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

/** API `countView` object (snake_case keys). */
export type DistributorCountView = {
  very_high?: number
  churn_risk?: number
  sales_opportunities?: number
  dormant?: number
  ai_agent_assigned?: number
  total_customers?: number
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
  /** e.g. "Pending", "Pending approval". */
  action_status?: string
  action_id?: string
  /** Comma-separated labels, e.g. "Cross-Sell, Slowing Customer, …". */
  category?: string
  [key: string]: unknown
}

export type DistributorSummaryApi = {
  cards?: DistributorSummaryApiCard[]
  counts?: DistributorSummaryApiCounts
  /** Preferred card counts from API (`countView`). */
  countView?: DistributorCountView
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

function toCount(value: unknown): number {
  if (value == null || value === "") return 0
  const n = typeof value === "number" ? value : Number(String(value).trim())
  if (!Number.isFinite(n) || n < 0) return 0
  return Math.floor(n)
}

function asRecord(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

/**
 * Parse countView when API sends:
 * - an object `{ very_high, ... }`
 * - an array `[{ very_high, ... }]`  ← live API uses countView[0]
 * - a JSON string of either
 */
function coerceCountViewObject(value: unknown): Record<string, unknown> | null {
  let current: unknown = value

  if (typeof current === "string" && current.trim()) {
    try {
      current = JSON.parse(current)
    } catch {
      return null
    }
  }

  // API shape: distributorSummary.countView[0]
  if (Array.isArray(current)) {
    current = current[0]
  }

  return asRecord(current)
}

/** Only scalar numbers/numeric strings are valid card counts (never arrays/objects). */
function readNumericCount(raw: unknown): number | undefined {
  if (raw == null || raw === "") return undefined
  if (typeof raw === "object") return undefined
  if (typeof raw === "boolean") return undefined
  const n = typeof raw === "number" ? raw : Number(String(raw).trim())
  if (!Number.isFinite(n) || n < 0) return undefined
  return Math.floor(n)
}

/** Read a count from countView using snake_case / camelCase / case-insensitive keys. */
function readCountViewField(
  countView: Record<string, unknown>,
  ...keys: string[]
): number | undefined {
  const entries = Object.entries(countView)
  const lowerKeyMap = new Map(
    entries.map(([k]) => [k.toLowerCase().replace(/[\s-]/g, "_"), k] as const)
  )
  for (const key of keys) {
    const normalizedKey = key.toLowerCase().replace(/[\s-]/g, "_")
    const actual =
      (Object.prototype.hasOwnProperty.call(countView, key) ? key : null) ??
      lowerKeyMap.get(normalizedKey)
    if (actual == null) continue
    const parsed = readNumericCount(countView[actual])
    if (parsed != null) return parsed
  }
  return undefined
}

function readNormalizedCountViewFields(
  source: Record<string, unknown>
): DistributorCountView {
  return {
    very_high: readCountViewField(
      source,
      "very_high",
      "veryHigh",
      "veryhigh",
      "total_need_attention",
      "totalNeedAttention"
    ),
    churn_risk: readCountViewField(source, "churn_risk", "churnRisk"),
    sales_opportunities: readCountViewField(
      source,
      "sales_opportunities",
      "salesOpportunities"
    ),
    dormant: readCountViewField(source, "dormant"),
    ai_agent_assigned: readCountViewField(
      source,
      "ai_agent_assigned",
      "aiAgentAssigned"
    ),
    total_customers: readCountViewField(
      source,
      "total_customers",
      "totalCustomers"
    ),
  }
}

function countViewHasAny(view: DistributorCountView): boolean {
  return Object.values(view).some((v) => v != null)
}

/**
 * Normalize API `countView` / `count_view` into canonical snake_case fields.
 * Source: `distributorSummary.countView[0]` (array) or `countView` (object).
 *
 * Total need Attention ← very_high
 * Churn Risk ← churn_risk
 * Sales Opportunities ← sales_opportunities
 * Dormant ← dormant
 * AI Agent Assigned ← ai_agent_assigned
 * Total Customers ← total_customers
 */
export function normalizeCountView(
  value: unknown
): DistributorCountView | undefined {
  const raw = coerceCountViewObject(value)
  if (!raw) return undefined

  // Prefer scalars on this object first (avoid diving into unrelated nested `.data`).
  const direct = readNormalizedCountViewFields(raw)
  if (countViewHasAny(direct)) return direct

  // Some payloads nest the numbers one level deeper.
  const nested =
    coerceCountViewObject(raw.countView) ??
    coerceCountViewObject(raw.count_view)
  if (!nested) return undefined

  const fromNested = readNormalizedCountViewFields(nested)
  return countViewHasAny(fromNested) ? fromNested : undefined
}

function pickCountViewFrom(
  ...sources: Array<Record<string, unknown> | null | undefined>
): DistributorCountView | undefined {
  for (const source of sources) {
    if (!source) continue
    const view = normalizeCountView(
      source.countView ?? source.count_view ?? source.CountView
    )
    if (view) return view
  }
  return undefined
}

/**
 * Walk a payload and return the first object found under a countView-like key.
 * Does NOT treat groups/customers objects as countView (that caused very_high → 0).
 */
function findCountViewDeep(
  value: unknown,
  depth = 0
): DistributorCountView | undefined {
  if (depth > 6 || value == null) return undefined
  const record = asRecord(value)
  if (!record) return undefined

  const fromKnownKeys = pickCountViewFrom(record)
  if (fromKnownKeys) return fromKnownKeys

  for (const nested of Object.values(record)) {
    if (!nested || typeof nested !== "object" || Array.isArray(nested)) continue
    const found = findCountViewDeep(nested, depth + 1)
    if (found) return found
  }
  return undefined
}

function withCountView(
  summary: DistributorSummaryApi,
  countView?: DistributorCountView
): DistributorSummaryApi {
  const existing = normalizeCountView(summary.countView)
  const resolved = existing ?? countView
  if (!resolved) return summary
  return { ...summary, countView: resolved }
}

function findDistributorSummaryRecord(
  response: unknown
): Record<string, unknown> | null {
  const root = asRecord(response)
  if (!root) return null

  const direct =
    asRecord(root.distributorSummary) ?? asRecord(root.distributor_summary)
  if (direct) return direct

  const data = asRecord(root.data)
  if (data) {
    const nested =
      asRecord(data.distributorSummary) ?? asRecord(data.distributor_summary)
    if (nested) return nested
    if (data.customers || data.countView || data.count_view || data.cards) {
      return data
    }
  }

  if (root.customers || root.countView || root.count_view || root.cards) {
    return root
  }

  return null
}

/**
 * Direct read of countView from the dashboard API payload.
 * Checks the common locations first, then deep-searches.
 */
export function resolveCountViewFromApiResponse(
  response: unknown
): DistributorCountView | undefined {
  const root = asRecord(response)
  if (!root) return undefined

  const summary =
    asRecord(root.distributorSummary) ?? asRecord(root.distributor_summary)
  const data = asRecord(root.data)
  const nestedSummary =
    asRecord(data?.distributorSummary) ?? asRecord(data?.distributor_summary)

  // Direct raw object paths (before deep walk) — matches live API shape.
  const directRaw =
    summary?.countView ??
    summary?.count_view ??
    nestedSummary?.countView ??
    nestedSummary?.count_view ??
    data?.countView ??
    data?.count_view ??
    root.countView ??
    root.count_view

  return (
    normalizeCountView(directRaw) ??
    pickCountViewFrom(summary, nestedSummary, data, root) ??
    findCountViewDeep(response)
  )
}

/**
 * Pull `distributorSummary` from the org dashboard API payload.
 * Card numbers come from `distributorSummary.countView`.
 */
export function extractDistributorSummary(
  response: unknown
): DistributorSummaryApi | null {
  if (!response || typeof response !== "object") return null

  const summaryRecord = findDistributorSummaryRecord(response)
  const countView = resolveCountViewFromApiResponse(response)

  if (summaryRecord) {
    return withCountView(summaryRecord as DistributorSummaryApi, countView)
  }

  if (countView) {
    return { countView }
  }

  return null
}

/**
 * Map summary KPI cards from `countView` only.
 *
 * - Total need Attention ← very_high
 * - Churn Risk ← churn_risk
 * - Sales Opportunities ← sales_opportunities
 * - Dormant ← dormant
 * - AI Agent Assigned ← ai_agent_assigned
 * - Total Customers ← total_customers
 */
export function mapDistributorSummaryCards(
  summary: DistributorSummaryApi | null | undefined,
  countViewOverride?: DistributorCountView | null
): DistributorSummaryStat[] {
  const cardsByKey = new Map<string, DistributorSummaryApiCard>()
  for (const card of summary?.cards ?? []) {
    if (card?.key) cardsByKey.set(String(card.key), card)
  }

  const countView =
    normalizeCountView(countViewOverride) ??
    normalizeCountView(summary?.countView) ??
    ({} as DistributorCountView)

  // Explicit field → card counts (never groups / counts / cards[].count).
  const countsByCardKey: Record<string, number> = {
    veryHigh: toCount(countView.very_high),
    churnRisk: toCount(countView.churn_risk),
    salesOpportunities: toCount(countView.sales_opportunities),
    dormant: toCount(countView.dormant),
    aiAgentAssigned: toCount(countView.ai_agent_assigned),
    totalCustomers: toCount(countView.total_customers),
  }

  return CARD_ORDER.map((key) => {
    const meta = CARD_META[key]!
    const apiCard = cardsByKey.get(key)

    return {
      id: meta.id,
      // Keep product copy for Very High card even if API still sends "Very High".
      label:
        key === "veryHigh"
          ? meta.fallbackLabel
          : apiCard?.label?.trim() || meta.fallbackLabel,
      count: countsByCardKey[key] ?? 0,
      description: meta.description,
      tone: meta.tone,
    }
  })
}

/** Total customers from `countView.total_customers` only. */
export function mapDistributorTotalCustomers(
  summary: DistributorSummaryApi | null | undefined,
  countViewOverride?: DistributorCountView | null
): number {
  const view =
    normalizeCountView(countViewOverride) ??
    normalizeCountView(summary?.countView)
  return toCount(view?.total_customers)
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

/** Split API `category` ("A, B, C") into trimmed unique tags. */
function parseCategoryTags(value: unknown): string[] {
  if (value == null) return []
  const raw = Array.isArray(value)
    ? value.map((v) => String(v ?? "").trim())
    : String(value).split(",")
  const seen = new Set<string>()
  const tags: string[] = []
  for (const part of raw) {
    const tag = part.trim()
    if (!tag) continue
    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    tags.push(tag)
  }
  return tags
}

function mapApiCustomerRow(
  row: DistributorSummaryApiCustomer,
  index = 0
): DistributorCustomer {
  const companyId = String(row.company_id ?? "").trim()
  const id = companyId || `api-customer-${index}`
  const raw = row as Record<string, unknown>
  const opportunityScoreRaw = pickScore(raw, [
    "opportunity_score",
    "opportunityScore",
  ])
  const churnScoreRaw = pickScore(raw, [
    "churn_score",
    "churnScore",
    "churn_risk_score",
  ])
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
    churnScore: churnScoreRaw ?? 0,
    churnScorePresent: churnScoreRaw != null,
    opportunityScore: opportunityScoreRaw ?? 0,
    opportunityScorePresent: opportunityScoreRaw != null,
    opportunityScoreDisplay,
    sentimentScore:
      pickScore(raw, ["sentiment_score", "sentimentScore"]) ?? 0,
    outstandingBalance: 0,
    whyAttention: String(raw.reason ?? "").trim(),
    recommendedNext: "",
    attentionReason: "",
    recentActivity: [],
    actionDetail: String(row.action_detail ?? "").trim() || undefined,
    actionStatus:
      String(row.action_status ?? raw.actionStatus ?? "").trim() || undefined,
    actionId: (() => {
      const rawId =
        row.action_id ??
        raw.actionId ??
        raw.Action_Id ??
        raw.actionID ??
        ""
      const id = String(rawId ?? "").trim()
      return id && id !== "null" && id !== "undefined" ? id : undefined
    })(),
    categories: parseCategoryTags(row.category ?? raw.categories),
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
