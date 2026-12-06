import type {
  DistributorAction,
  DistributorCustomer,
  DistributorCustomerWorkspaceData,
  DistributorPriorityId,
} from "../types"

/**
 * Synthetic demo customers — not real CRM accounts.
 * Swap this file (or the mock API) when wiring live distributor endpoints.
 */
const customers: DistributorCustomer[] = [
  {
    id: "cust_premier",
    companyName: "Premier Flooring",
    customerType: "Retailer",
    assignedTo: "Sales rep",
    status: "At risk",
    lifetimeRevenue: 210000,
    yearRevenue: 28000,
    yearGrowthPct: -22,
    daysSinceOrder: 64,
    usualCycleDays: 21,
    churnScore: 85,
    opportunityScore: 42,
    sentimentScore: 35,
    outstandingBalance: 0,
    whyAttention:
      "Purchase frequency has dropped from every 21 days to every 64 days; last message unanswered.",
    recommendedNext: "Call the owner and offer a project review this week.",
    primaryContact: "Marcus Reed",
    attentionReason: "Retention outreach",
    recentActivity: [
      "Retention email sent – awaiting reply · 3 days ago",
      "Churn score rose 71 → 85 · 6 days ago",
      "Last order $3,900 · 64 days ago",
    ],
  },
  {
    id: "cust_arizona",
    companyName: "Arizona Tile Studio",
    customerType: "Retailer",
    assignedTo: "AI agent",
    status: "Active",
    lifetimeRevenue: 245000,
    yearRevenue: 86000,
    yearGrowthPct: 18,
    daysSinceOrder: 12,
    usualCycleDays: 21,
    churnScore: 18,
    opportunityScore: 92,
    sentimentScore: 90,
    outstandingBalance: 4500,
    whyAttention:
      "Buys porcelain regularly but has never bought compatible installation accessories.",
    recommendedNext:
      "Send the 2,000 sq. ft. porcelain quotation, then recommend accessories.",
    primaryContact: "Sofia Martinez",
    attentionReason: "Quotation request",
    recentActivity: [
      "Quotation requested by email · today",
      "Quotation preparation action created · today",
      "Product recommendation sent · 5 days ago",
      "Order received $11,200 · 12 days ago",
    ],
  },
  {
    id: "cust_elite",
    companyName: "Elite Stone Design",
    customerType: "Designer",
    assignedTo: "AI agent",
    status: "Active",
    lifetimeRevenue: 132000,
    yearRevenue: 61000,
    yearGrowthPct: 24,
    daysSinceOrder: 9,
    usualCycleDays: 18,
    churnScore: 24,
    opportunityScore: 87,
    sentimentScore: 82,
    outstandingBalance: 0,
    whyAttention: "Strong purchase growth and demand for higher-value natural stone.",
    recommendedNext: "Share premium natural stone options.",
    primaryContact: "Daniel Brooks",
    attentionReason: "Upselling opportunity",
    recentActivity: [
      "Product recommendation scheduled · today",
      "Order $8,400 · 9 days ago",
    ],
  },
  {
    id: "cust_modern",
    companyName: "Modern Floor Solutions",
    customerType: "Contractor",
    assignedTo: "Sales rep",
    status: "At risk",
    lifetimeRevenue: 188000,
    yearRevenue: 22500,
    yearGrowthPct: -31,
    daysSinceOrder: 96,
    usualCycleDays: 45,
    churnScore: 78,
    opportunityScore: 65,
    sentimentScore: 42,
    outstandingBalance: 2100,
    whyAttention:
      "Historically valuable customer with a longer-than-usual purchase gap.",
    recommendedNext: "Send a sample of the new tile collection.",
    primaryContact: "Rachel Kim",
    attentionReason: "Sample request",
    recentActivity: [
      "Sample request logged · 2 days ago",
      "Order $5,100 · 96 days ago",
    ],
  },
  {
    id: "cust_sunrise",
    companyName: "Sunrise Contractors",
    customerType: "Contractor",
    assignedTo: "AI agent",
    status: "Active",
    lifetimeRevenue: 96000,
    yearRevenue: 48000,
    yearGrowthPct: 9,
    daysSinceOrder: 38,
    usualCycleDays: 42,
    churnScore: 32,
    opportunityScore: 76,
    sentimentScore: 85,
    outstandingBalance: 0,
    whyAttention: "Approaching its expected reorder date.",
    recommendedNext: "Confirm travertine paver stock and send a reorder reminder.",
    primaryContact: "Owen Patel",
    attentionReason: "Stock inquiry",
    recentActivity: [
      "Stock inquiry by SMS · today",
      "Order $6,300 · 38 days ago",
    ],
  },
  {
    id: "cust_pacific",
    companyName: "Pacific Stone Supply",
    customerType: "Retailer",
    assignedTo: "Sales manager",
    status: "At risk",
    lifetimeRevenue: 154000,
    yearRevenue: 18200,
    yearGrowthPct: -18,
    daysSinceOrder: 71,
    usualCycleDays: 30,
    churnScore: 76,
    opportunityScore: 48,
    sentimentScore: 51,
    outstandingBalance: 0,
    whyAttention:
      "Requested discount exceeds the permitted limit; order awaiting approval.",
    recommendedNext: "Approve or counter the discount request.",
    primaryContact: "Isabel Torres",
    attentionReason: "Order approval",
    recentActivity: [
      "Order held for approval · today",
      "Order $9,800 · 71 days ago",
    ],
  },
  {
    id: "cust_urban",
    companyName: "Urban Tile Works",
    customerType: "Builder",
    assignedTo: "AI agent",
    status: "At risk",
    lifetimeRevenue: 87000,
    yearRevenue: 15000,
    yearGrowthPct: -12,
    daysSinceOrder: 58,
    usualCycleDays: 28,
    churnScore: 72,
    opportunityScore: 39,
    sentimentScore: 47,
    outstandingBalance: 6800,
    whyAttention: "Overdue invoice and slowing orders.",
    recommendedNext: "Send payment reminder before the next quotation.",
    primaryContact: "Ethan Clark",
    attentionReason: "Overdue payment",
    recentActivity: [
      "Payment reminder due · today",
      "Invoice 41 days overdue",
    ],
  },
  {
    id: "cust_summit",
    companyName: "Summit Flooring",
    customerType: "Retailer",
    assignedTo: "Unassigned",
    status: "Dormant",
    lifetimeRevenue: 73000,
    yearRevenue: 9000,
    yearGrowthPct: -40,
    daysSinceOrder: 142,
    usualCycleDays: 60,
    churnScore: 58,
    opportunityScore: 61,
    sentimentScore: 60,
    outstandingBalance: 0,
    whyAttention:
      "Valuable account with no sales coverage and a long purchase gap.",
    recommendedNext: "Start an AI reactivation campaign.",
    primaryContact: "Ava Johnson",
    attentionReason: "Dormant account",
    recentActivity: [
      "Quotation follow-up email delivered · today",
      "Order $2,200 · 142 days ago",
    ],
  },
]

const actions: DistributorAction[] = [
  {
    id: "act_1",
    title: "Follow-up required",
    customerId: "cust_premier",
    reason: "Purchase frequency declining; churn score is 85.",
    assignedTo: "Sales rep",
    priority: "Critical",
    due: "Overdue",
    status: "Pending",
  },
  {
    id: "act_2",
    title: "Send quotation",
    customerId: "cust_arizona",
    reason: "Customer requested porcelain tile pricing.",
    assignedTo: "AI agent",
    priority: "High",
    due: "Today",
    status: "Pending",
  },
  {
    id: "act_3",
    title: "Send product recommendation",
    customerId: "cust_elite",
    reason: "Premium natural stone upselling opportunity.",
    assignedTo: "AI agent",
    priority: "High",
    due: "Today",
    status: "Pending",
  },
  {
    id: "act_4",
    title: "Reply to customer query",
    customerId: "cust_sunrise",
    reason: "Customer requested delivery and stock details.",
    assignedTo: "AI agent",
    priority: "High",
    due: "Today",
    status: "Pending",
  },
  {
    id: "act_5",
    title: "Approve received order",
    customerId: "cust_pacific",
    reason: "Requested discount exceeds permitted limit.",
    assignedTo: "Sales manager",
    priority: "High",
    due: "Today",
    status: "Approval",
  },
  {
    id: "act_6",
    title: "Send payment reminder",
    customerId: "cust_urban",
    reason: "Outstanding invoice is overdue.",
    assignedTo: "AI agent",
    priority: "Medium",
    due: "Today",
    status: "Pending",
  },
  {
    id: "act_7",
    title: "Send product sample",
    customerId: "cust_modern",
    reason: "Customer interested in a new tile collection.",
    assignedTo: "Sales rep",
    priority: "Medium",
    due: "Tomorrow",
    status: "Pending",
  },
  {
    id: "act_8",
    title: "Send follow-up email",
    customerId: "cust_summit",
    reason: "Quotation follow-up email delivered.",
    assignedTo: "AI agent",
    priority: "Medium",
    due: "Today",
    status: "Completed",
  },
]

export function isOpenAction(status: DistributorAction["status"]): boolean {
  return status === "Pending" || status === "Approval" || status === "Snoozed"
}

export function resolveCustomerPriority(
  customer: DistributorCustomer
): DistributorPriorityId {
  if (customer.churnScore >= 75 || customer.opportunityScore >= 85) {
    return "very_high"
  }
  if (
    customer.churnScore >= 65 ||
    customer.opportunityScore >= 60 ||
    customer.status === "Dormant"
  ) {
    return "high"
  }
  return "normal"
}

function buildSummaryAndFilters(
  customerList: DistributorCustomer[],
  actionList: DistributorAction[],
  totalSystemCustomers: number
): Pick<
  DistributorCustomerWorkspaceData,
  "summaryStats" | "priorityFilters"
> {
  const openByCustomer = new Set(
    actionList.filter((a) => isOpenAction(a.status)).map((a) => a.customerId)
  )

  const hasOpen = (c: DistributorCustomer) => openByCustomer.has(c.id)
  const priorityOf = resolveCustomerPriority

  const groups = {
    very: (c: DistributorCustomer) =>
      hasOpen(c) && priorityOf(c) === "very_high",
    risk: (c: DistributorCustomer) => c.churnScore >= 65,
    opp: (c: DistributorCustomer) => c.opportunityScore >= 70,
    dormant: (c: DistributorCustomer) => c.status === "Dormant",
    aiassigned: (c: DistributorCustomer) => c.assignedTo === "AI agent",
  }

  const priorityCounts = {
    very_high: customerList.filter(
      (c) => hasOpen(c) && priorityOf(c) === "very_high"
    ).length,
    high: customerList.filter((c) => hasOpen(c) && priorityOf(c) === "high")
      .length,
    normal: customerList.filter(
      (c) => hasOpen(c) && priorityOf(c) === "normal"
    ).length,
  }

  return {
    summaryStats: [
      {
        id: "very",
        label: "Very High",
        count: customerList.filter(groups.very).length,
        description: "Customers with urgent open actions",
        tone: "danger",
      },
      {
        id: "risk",
        label: "Churn Risk",
        count: customerList.filter(groups.risk).length,
        description: "Churn score 65 or above",
        tone: "danger",
      },
      {
        id: "opp",
        label: "Sales Opportunities",
        count: customerList.filter(groups.opp).length,
        description: "Opportunity score 70 or above",
        tone: "success",
      },
      {
        id: "dormant",
        label: "Dormant",
        count: customerList.filter(groups.dormant).length,
        description: "Accounts to reactivate",
        tone: "warning",
      },
      {
        id: "aiassigned",
        label: "AI Agent Assigned",
        count: customerList.filter(groups.aiassigned).length,
        description: "Accounts assigned to the AI agent",
        tone: "success",
      },
      {
        id: "all",
        label: "Total Customers",
        count: totalSystemCustomers,
        description: "All customers in the system",
        tone: "neutral",
      },
    ],
    priorityFilters: [
      { id: "very_high", label: "Very High", count: priorityCounts.very_high },
      { id: "high", label: "High", count: priorityCounts.high },
      { id: "normal", label: "Normal", count: priorityCounts.normal },
    ],
  }
}

const TOTAL_SYSTEM_CUSTOMERS = 366

const { summaryStats, priorityFilters } = buildSummaryAndFilters(
  customers,
  actions,
  TOTAL_SYSTEM_CUSTOMERS
)

/**
 * Static Customer Workspace payload used by the mock API.
 * Keep shape identical to the future real API response so the UI can swap sources.
 */
export const sampleCustomerWorkspaceData: DistributorCustomerWorkspaceData = {
  orgName: "QDI Surfaces",
  updatedLabel: "Refreshed Dec 3, 2026",
  title: "Customer Workspace",
  subtitle:
    "Manage customer priorities, sales opportunities and recommended actions in one place.",
  listNote: "Click a priority tab again to clear the filter.",
  totalSystemCustomers: TOTAL_SYSTEM_CUSTOMERS,
  summaryStats,
  priorityFilters,
  customers,
  actions,
}

/** Recompute summary/filters after local action status changes (mock mutations). */
export function rebuildWorkspaceDerived(
  data: DistributorCustomerWorkspaceData
): DistributorCustomerWorkspaceData {
  const derived = buildSummaryAndFilters(
    data.customers,
    data.actions,
    data.totalSystemCustomers
  )
  return { ...data, ...derived }
}
