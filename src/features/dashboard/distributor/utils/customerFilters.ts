import type {
  DistributorCustomer,
  DistributorPriorityId,
  DistributorSummaryGroupId,
} from "../types"

/**
 * Priority buckets used by the Very High / High / Normal chips.
 * Prefers API `groups.veryHigh` membership when available, otherwise score rules
 * from the Distributor HTML prototype:
 * - Very High: churn ≥ 75 OR opportunity ≥ 85
 * - High: churn ≥ 65 OR opportunity ≥ 60 OR status Dormant
 * - Normal: everyone else
 */
export function resolveCustomerPriority(
  customer: DistributorCustomer,
  veryHighIds?: ReadonlySet<string> | null
): DistributorPriorityId {
  if (veryHighIds?.has(customer.id)) return "very_high"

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

export function matchesSummaryGroup(
  customer: DistributorCustomer,
  groupId: DistributorSummaryGroupId,
  priority: DistributorPriorityId,
  groupMemberIds?: Partial<Record<DistributorSummaryGroupId, string[]>>
): boolean {
  if (groupId === "all") return true

  // When API groups are present, use membership (including empty lists).
  if (groupMemberIds && Object.prototype.hasOwnProperty.call(groupMemberIds, groupId)) {
    const members = groupMemberIds[groupId] ?? []
    return members.includes(customer.id)
  }

  switch (groupId) {
    case "very":
      return priority === "very_high"
    case "risk":
      return customer.churnScore >= 65
    case "opp":
      return customer.opportunityScore >= 70
    case "dormant":
      return customer.status === "Dormant"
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
