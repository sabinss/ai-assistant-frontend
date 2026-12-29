/** Priority buckets for Customer Workspace filters. */
export type DistributorPriorityId = "very_high" | "high" | "normal"

export type DistributorCustomerStatus = "Active" | "At risk" | "Dormant"

export type DistributorAssignee =
  | "AI agent"
  | "Sales rep"
  | "Sales manager"
  | "Unassigned"
  | string

export type DistributorActionStatus =
  | "Pending"
  | "Approval"
  | "Snoozed"
  | "Completed"
  | "Rejected"

export type DistributorActionPriority =
  | "Critical"
  | "High"
  | "Medium"
  | "Low"

/** KPI cards at the top of Customer Workspace. */
export type DistributorSummaryGroupId =
  | "all"
  | "very"
  | "risk"
  | "opp"
  | "dormant"
  | "aiassigned"

export type DistributorSummaryTone =
  | "danger"
  | "warning"
  | "success"
  | "neutral"

export type DistributorSummaryStat = {
  id: DistributorSummaryGroupId
  label: string
  count: number
  description: string
  tone: DistributorSummaryTone
}

/** Priority chip id; `"all"` means no priority filter. */
export type DistributorPriorityFilterId = DistributorPriorityId | "all"

export type DistributorPriorityFilter = {
  id: DistributorPriorityFilterId
  label: string
  count: number
}

export type DistributorAction = {
  id: string
  title: string
  customerId: string
  reason: string
  assignedTo: DistributorAssignee
  priority: DistributorActionPriority
  due: string
  status: DistributorActionStatus
}

export type DistributorCustomer = {
  id: string
  companyName: string
  customerType: string
  assignedTo: DistributorAssignee
  status: DistributorCustomerStatus
  lifetimeRevenue: number
  yearRevenue: number
  /** When null/undefined, growth % is hidden in the UI. */
  yearGrowthPct?: number | null
  daysSinceOrder: number
  usualCycleDays: number
  churnScore: number
  /** True when API sent `churn_score` (including explicit 0). */
  churnScorePresent?: boolean
  /**
   * From API `opportunity_score` — used for summary-card / chip filter rules
   * (backend buckets such as 75 / 100).
   */
  opportunityScore: number
  /** True when API sent `opportunity_score` (including explicit 0). */
  opportunityScorePresent?: boolean
  /**
   * Continuous opportunity value for UI when API also sends
   * `expansion_opp_score` / `opp_score` (same pattern as other dashboards).
   */
  opportunityScoreDisplay?: number
  sentimentScore: number
  outstandingBalance: number
  whyAttention: string
  recommendedNext: string
  primaryContact: string
  attentionReason: string
  recentActivity: string[]
  /** Optional profile fields from API `distributorSummary.customers`. */
  contactRole?: string
  email?: string
  phone?: string
  customerSince?: string
  tenantId?: string
  /** From API `action_detail` — shown in the Next Open Action column. */
  actionDetail?: string
  /**
   * From API `action_status` — Complete/Reject only when
   * "Pending" or "Pending approval" (case-insensitive).
   */
  actionStatus?: string
  /** From API `action_id` — sent with Complete/Reject status updates. */
  actionId?: string
  /**
   * From API `category` — comma-separated labels split into tags
   * (shown below Churn / Opp / Sentiment on the list row).
   */
  categories?: string[]
}

export type DistributorCustomerWorkspaceData = {
  orgName: string
  updatedLabel: string
  title: string
  subtitle: string
  listNote: string
  /** System-wide total (may exceed detailed demo customers). */
  totalSystemCustomers: number
  summaryStats: DistributorSummaryStat[]
  priorityFilters: DistributorPriorityFilter[]
  customers: DistributorCustomer[]
  actions: DistributorAction[]
  /**
   * company_id lists from `distributorSummary.groups` for summary-card filtering.
   * When present, card clicks filter by membership instead of local heuristics.
   */
  summaryGroupMemberIds?: Partial<
    Record<DistributorSummaryGroupId, string[]>
  >
}

/** Tabs on the customer detail page. */
export type DistributorCustomerDetailTab =
  | "details"
  | "contacts"
  | "actions"
  | "texts"
  | "calls"
  | "emails"
  | "whatsapp"

export type DistributorContact = {
  id: string
  name: string
  role: string
  email: string
  phone: string
  primary: boolean
}

export type DistributorMessageDirection = "in" | "out"

export type DistributorMessage = {
  id: string
  direction: DistributorMessageDirection
  body: string
  date: string
  actor: string
  subject?: string
}

export type DistributorCallRecord = {
  id: string
  direction: DistributorMessageDirection
  body: string
  date: string
  actor: string
  durationSec: number
  status: "Completed" | "No answer"
}

/**
 * Full customer profile payload for the detail page.
 * Kept separate from list rows so a future GET /customers/:id can replace the mock 1:1.
 */
export type DistributorCustomerDetail = {
  customer: DistributorCustomer
  customerSince: string
  contactRole: string
  email: string
  phone: string
  attentionLabel: string
  contacts: DistributorContact[]
  actions: DistributorAction[]
  messages: {
    texts: DistributorMessage[]
    emails: DistributorMessage[]
    whatsapp: DistributorMessage[]
    calls: DistributorCallRecord[]
  }
}

/** Top-level Distributor dashboard workspaces (matches HTML nav). */
export type DistributorWorkspaceId =
  | "customers"
  | "communication"
  | "ai_performance"

export type DistributorCommChannel =
  | "texts"
  | "calls"
  | "emails"
  | "whatsapp"

export type DistributorCommunicationThread = {
  customerId: string
  companyName: string
  customerType: string
  assignedTo: DistributorAssignee
  status: DistributorCustomerStatus
  primaryContact: string
  texts: DistributorMessage[]
  emails: DistributorMessage[]
  whatsapp: DistributorMessage[]
  calls: DistributorCallRecord[]
}

export type DistributorCommunicationData = {
  title: string
  subtitle: string
  orgName: string
  updatedLabel: string
  /** Badge count shown on Communication nav (needs-attention style). */
  inboxBadgeCount: number
  threads: DistributorCommunicationThread[]
}

export type DistributorAiPeriod =
  | "This Year"
  | "This Quarter"
  | "This Month"
  | "This Week"

export type DistributorAiBarItem = {
  label: string
  value: number
}

export type DistributorAiPeriodSummary = {
  period: DistributorAiPeriod
  rangeLabel: string
  revenueCents: number
  revenueCustomerCount: number
  opportunities: number
  actionsCompleted: number
  unassignedCovered: number
  unassignedTotal: number
  channels: DistributorAiBarItem[]
  actionTypes: DistributorAiBarItem[]
}

export type DistributorAiPerformanceData = {
  title: string
  subtitle: string
  orgName: string
  updatedLabel: string
  asOfLabel: string
  periods: DistributorAiPeriodSummary[]
}
