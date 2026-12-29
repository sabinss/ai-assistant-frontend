import { sampleAiPerformanceData } from "../data/sampleAiPerformance"
import { sampleCommunicationData } from "../data/sampleCommunication"
import { sampleCustomerDetailsById } from "../data/sampleCustomerDetails"
import {
  rebuildWorkspaceDerived,
  sampleCustomerWorkspaceData,
} from "../data/sampleCustomerWorkspace"
import type {
  DistributorActionStatus,
  DistributorAiPerformanceData,
  DistributorCommunicationData,
  DistributorCustomerDetail,
  DistributorCustomerWorkspaceData,
} from "../types"

const MOCK_LATENCY_MS = 450
const MOCK_DETAIL_LATENCY_MS = 320

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * In-memory session store so mock mutations (complete / snooze / reject)
 * persist across re-renders until a full page reload.
 * Replace with real HTTP + server state when the API is ready.
 */
let sessionData: DistributorCustomerWorkspaceData = structuredClone(
  sampleCustomerWorkspaceData
)

let sessionDetails: Record<string, DistributorCustomerDetail> = structuredClone(
  sampleCustomerDetailsById
)

function syncDetailActionsFromSession(): void {
  for (const customerId of Object.keys(sessionDetails)) {
    const detail = sessionDetails[customerId]
    if (!detail) continue
    const customer = sessionData.customers.find((c) => c.id === customerId)
    sessionDetails[customerId] = {
      ...detail,
      customer: customer ?? detail.customer,
      actions: sessionData.actions.filter((a) => a.customerId === customerId),
    }
  }
}

/**
 * Fake GET for Distributor Customer Workspace.
 *
 * Swap implementation later, e.g.:
 *   return http.get(`/organization/dashboard/data?industry=Distributor`, {
 *     headers: { Authorization: `Bearer ${accessToken}` },
 *   })
 */
export async function fetchDistributorDashboardData(
  _accessToken?: string | null
): Promise<DistributorCustomerWorkspaceData> {
  await delay(MOCK_LATENCY_MS)
  return structuredClone(sessionData)
}

/**
 * Fake GET for a single customer profile.
 *
 * Swap later, e.g.:
 *   return http.get(`/organization/dashboard/customers/${customerId}`, {
 *     headers: { Authorization: `Bearer ${accessToken}` },
 *   })
 */
export async function fetchDistributorCustomerDetail(
  customerId: string,
  _accessToken?: string | null
): Promise<DistributorCustomerDetail> {
  await delay(MOCK_DETAIL_LATENCY_MS)
  syncDetailActionsFromSession()
  const detail = sessionDetails[customerId]
  if (!detail) {
    throw new Error(`Customer not found: ${customerId}`)
  }
  return structuredClone(detail)
}

/**
 * Fake GET for Communication workspace.
 * Swap later for a real communications inbox endpoint.
 */
export async function fetchDistributorCommunicationData(
  _accessToken?: string | null
): Promise<DistributorCommunicationData> {
  await delay(MOCK_DETAIL_LATENCY_MS)
  return structuredClone(sampleCommunicationData)
}

/**
 * Fake GET for AI Agent Performance workspace.
 * Swap later for a real analytics endpoint.
 */
export async function fetchDistributorAiPerformanceData(
  _accessToken?: string | null
): Promise<DistributorAiPerformanceData> {
  await delay(MOCK_DETAIL_LATENCY_MS)
  return structuredClone(sampleAiPerformanceData)
}

export type UpdateDistributorActionInput = {
  actionId: string
  status: DistributorActionStatus
  due?: string
}

/**
 * Fake PATCH for action status changes from inline controls.
 * Replace with a real endpoint when available.
 */
export async function updateDistributorAction(
  input: UpdateDistributorActionInput,
  _accessToken?: string | null
): Promise<DistributorCustomerWorkspaceData> {
  await delay(220)

  const actions = sessionData.actions.map((action) => {
    if (action.id !== input.actionId) return action
    return {
      ...action,
      status: input.status,
      due: input.due ?? action.due,
    }
  })

  sessionData = rebuildWorkspaceDerived({ ...sessionData, actions })
  syncDetailActionsFromSession()
  return structuredClone(sessionData)
}

/** Reset mock store to the original sample payload (useful in tests / demos). */
export function resetDistributorMockData(): void {
  sessionData = structuredClone(sampleCustomerWorkspaceData)
  sessionDetails = structuredClone(sampleCustomerDetailsById)
}
