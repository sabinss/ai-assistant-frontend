import http from "@/config/http"

export type DashboardDataParams = {
  industry: string
  /** Patient priority tab: "Very High" | "High" */
  urgency?: string
}

/**
 * GET `/organization/dashboard/data?industry=...&urgency=...`
 * Industry-specific dashboard payload for the logged-in org.
 */
export async function fetchOrganizationDashboardData(
  accessToken: string,
  params: DashboardDataParams
): Promise<unknown> {
  const { data } = await http.get("/organization/dashboard/data", {
    headers: { Authorization: `Bearer ${accessToken}` },
    params: {
      industry: params.industry,
      ...(params.urgency ? { urgency: params.urgency } : {}),
    },
  })
  return data
}

/**
 * GET `/organization/dashboard/data/distributor?company_id=...`
 * Distributor customer detail payload for a single company.
 */
export async function fetchDistributorDashboardCustomerByCompanyId(
  accessToken: string,
  companyId: string
): Promise<unknown> {
  const { data } = await http.get("/organization/dashboard/data/distributor", {
    headers: { Authorization: `Bearer ${accessToken}` },
    params: { company_id: companyId },
  })
  return data
}

export type DistributorCustomerStatusUpdate = "Complete" | "Reject"

/**
 * POST `/organization/dashboard/data/distributor/status`
 * Mark a distributor customer row Complete or Reject.
 */
export async function updateDistributorCustomerStatus(
  accessToken: string,
  params: {
    companyId: string
    customerStatus: DistributorCustomerStatusUpdate
    /** From API `action_id` on the customer row — always sent. */
    actionId: string
  }
): Promise<unknown> {
  const payload = {
    company_id: params.companyId,
    customer_status: params.customerStatus,
    action_id: params.actionId,
  }
  console.log("[updateDistributorCustomerStatus] payload", payload)
  const { data } = await http.post(
    "/organization/dashboard/data/distributor/status",
    payload,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  )
  return data
}
