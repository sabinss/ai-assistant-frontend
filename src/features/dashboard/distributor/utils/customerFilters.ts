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
 * Priority buckets used by the Very High / High / Normal chips
 * (Total Customers / default list).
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
 * Score bands for Churn Risk / Sales Opportunities chips (inclusive):
 * - Normal → score has a value AND score < 70
 * - High → 70 ≤ score ≤ 90
 * - Very High → score > 90 (includes 100)
 * Returns null when score is missing so it is not counted in any chip.
 */
export function resolveScoreBandPriority(
  score: number | null | undefined,
  hasValue = true
): DistributorPriorityId | null {
  if (!hasValue || score == null || score === "") return null
  const n = Number(score)
  if (!Number.isFinite(n)) return null
  if (n < 70) return "normal"
  if (n >= 70 && n <= 90) return "high"
  // n > 90 (100 included)
  return "very_high"
}

/**
 * Chip priority for the active summary card.
 * - Churn Risk → bands on churn_score (only when API sent a value)
 * - Sales Opportunities → bands on opportunity_score (only when API sent a value)
 * - Otherwise → default resolveCustomerPriority
 */
export function resolveChipPriorityForGroup(
  customer: DistributorCustomer,
  groupId: DistributorSummaryGroupId,
  veryHighIds?: ReadonlySet<string> | null
): DistributorPriorityId | null {
  if (groupId === "risk") {
    // Only when churn_score was present on the API row (false = missing).
    return resolveScoreBandPriority(
      customer.churnScore,
      customer.churnScorePresent ?? true
    )
  }
  if (groupId === "opp") {
    // Only when opportunity_score was present on the API row (false = missing).
    return resolveScoreBandPriority(
      customer.opportunityScore,
      customer.opportunityScorePresent ?? true
    )
  }
  return resolveCustomerPriority(customer, veryHighIds)
}

/**
 * Very High / High / Normal chips only for Churn Risk and Sales Opportunities
 * (and Total Customers). Other cards show All only.
 */
export function shouldShowPriorityScoreChips(
  groupId: DistributorSummaryGroupId
): boolean {
  return groupId === "risk" || groupId === "opp" || groupId === "all"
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

/**
 * Complete/Reject visibility from API `action_status`.
 * Shows only for "pending" or "pending approval" (case-insensitive).
 */
export function isPendingActionStatus(
  actionStatus: string | null | undefined
): boolean {
  const s = String(actionStatus ?? "")
    .trim()
    .toLowerCase()
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
  return s === "pending" || s === "pending approval"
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
