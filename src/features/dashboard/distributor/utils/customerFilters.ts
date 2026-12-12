import type {
  DistributorCustomer,
  DistributorPriorityId,
  DistributorSummaryGroupId,
} from "../types"

/** Prefer continuous display score when API sent both bucket + display values. */
export function effectiveOpportunityScore(
  customer: DistributorCustomer
): number {
  return Number(
    customer.opportunityScoreDisplay ?? customer.opportunityScore ?? 0
  )
}

/** Total need Attention / veryHigh: opportunity score >= 80 */
export function isBackendVeryHigh(customer: DistributorCustomer): boolean {
  return effectiveOpportunityScore(customer) >= 80
}

/** Churn Risk: churn_score === 100 || === 75 */
export function isBackendChurnRisk(customer: DistributorCustomer): boolean {
  const score = Number(customer.churnScore)
  return score === 100 || score === 75
}

/** Sales Opportunities: opportunity score > 70 */
export function isBackendSalesOpportunity(
  customer: DistributorCustomer
): boolean {
  return effectiveOpportunityScore(customer) > 70
}

/**
 * Dormant:
 * status dormant/inactive OR last_purchase_days > 90
 * (`inactive` is mapped to status "Dormant" when loading API rows.)
 */
export function isBackendDormant(customer: DistributorCustomer): boolean {
  if (customer.status === "Dormant") return true
  const days = Number(customer.daysSinceOrder)
  return !Number.isNaN(days) && days > 90
}

/**
 * Priority buckets used by the Very High / High / Normal chips.
 * - Very High → opportunity score >= 80
 * - High → churn 100/75, or dormant / last purchase > 90 days
 * - Normal → everyone else
 */
export function resolveCustomerPriority(
  customer: DistributorCustomer,
  veryHighIds?: ReadonlySet<string> | null
): DistributorPriorityId {
  if (veryHighIds?.has(customer.id) || isBackendVeryHigh(customer)) {
    return "very_high"
  }
  if (isBackendChurnRisk(customer) || isBackendDormant(customer)) {
    return "high"
  }
  return "normal"
}

/**
 * Summary-card list filter — based on each customer's scores/status so the
 * same customer can appear under every card they qualify for
 * (e.g. churn risk AND opportunity > 70).
 */
export function matchesSummaryGroup(
  customer: DistributorCustomer,
  groupId: DistributorSummaryGroupId,
  _priority?: DistributorPriorityId,
  _groupMemberIds?: Partial<Record<DistributorSummaryGroupId, string[]>>
): boolean {
  if (groupId === "all") return true

  switch (groupId) {
    case "very":
      return isBackendVeryHigh(customer)
    case "risk":
      return isBackendChurnRisk(customer)
    case "opp":
      return isBackendSalesOpportunity(customer)
    case "dormant":
      return isBackendDormant(customer)
    case "aiassigned":
      return /ai\s*agent/i.test(customer.assignedTo)
    default:
      return true
  }
}

/** Search company, contact, industry, assignee, status, and company id. */
export function matchesCustomerSearch(
  customer: DistributorCustomer,
  query: string
): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true

  const haystack = [
    customer.companyName,
    customer.primaryContact,
    customer.customerType,
    customer.assignedTo,
    customer.status,
    customer.id,
    customer.email,
    customer.phone,
    customer.contactRole,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()

  return haystack.includes(q)
}
