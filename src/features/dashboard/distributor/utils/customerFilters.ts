import type {
  DistributorCustomer,
  DistributorPriorityId,
  DistributorSummaryGroupId,
} from "../types"

/** Backend `veryHigh`: opportunity_score >= 80 */
export function isBackendVeryHigh(customer: DistributorCustomer): boolean {
  return Number(customer.opportunityScore) >= 80
}

/** Backend `churnRisk`: churn_score === 100 || === 75 */
export function isBackendChurnRisk(customer: DistributorCustomer): boolean {
  const score = Number(customer.churnScore)
  return score === 100 || score === 75
}

/** Backend `salesOpportunities`: opportunity_score === 100 || === 75 */
export function isBackendSalesOpportunity(
  customer: DistributorCustomer
): boolean {
  const score = Number(customer.opportunityScore)
  return score === 100 || score === 75
}

/**
 * Backend `dormant`:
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
 * Aligned with distributor backend group rules:
 * - Very High → opportunity_score >= 80
 * - High → churn_score is 100 or 75, or dormant/inactive / last purchase > 90 days
 * - Normal → everyone else
 *
 * (Sales-opportunity scores 75/100 already fall under Very High via opp >= 80.)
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

export function matchesSummaryGroup(
  customer: DistributorCustomer,
  groupId: DistributorSummaryGroupId,
  _priority: DistributorPriorityId,
  groupMemberIds?: Partial<Record<DistributorSummaryGroupId, string[]>>
): boolean {
  if (groupId === "all") return true

  // When API groups are present, use membership (including empty lists).
  if (
    groupMemberIds &&
    Object.prototype.hasOwnProperty.call(groupMemberIds, groupId)
  ) {
    const members = groupMemberIds[groupId] ?? []
    return members.includes(customer.id)
  }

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
