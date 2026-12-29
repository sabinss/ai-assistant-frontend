import type {
  DistributorCommunicationData,
  DistributorCommunicationThread,
} from "../types"
import { sampleCustomerDetailsById } from "./sampleCustomerDetails"
import { sampleCustomerWorkspaceData } from "./sampleCustomerWorkspace"

function buildThreads(): DistributorCommunicationThread[] {
  return sampleCustomerWorkspaceData.customers.map((customer) => {
    const detail = sampleCustomerDetailsById[customer.id]
    return {
      customerId: customer.id,
      companyName: customer.companyName,
      customerType: customer.customerType,
      assignedTo: customer.assignedTo,
      status: customer.status,
      primaryContact: customer.primaryContact,
      texts: detail?.messages.texts ?? [],
      emails: detail?.messages.emails ?? [],
      whatsapp: detail?.messages.whatsapp ?? [],
      calls: detail?.messages.calls ?? [],
    }
  })
}

const threads = buildThreads()

/** Customers with an inbound last message (or incomplete last call) across channels. */
function inboxBadgeCount(list: DistributorCommunicationThread[]): number {
  return list.filter((thread) => {
    const channels = [
      thread.texts,
      thread.emails,
      thread.whatsapp,
    ] as const
    for (const messages of channels) {
      const last = messages[messages.length - 1]
      if (last?.direction === "in") return true
    }
    const lastCall = thread.calls[thread.calls.length - 1]
    return lastCall?.status === "No answer"
  }).length
}

/**
 * Communication workspace payload.
 * Swap via mock API → real endpoint later without changing the UI.
 */
export const sampleCommunicationData: DistributorCommunicationData = {
  title: "Communication",
  subtitle:
    "Every text, call, email and WhatsApp conversation with your customers",
  orgName: sampleCustomerWorkspaceData.orgName,
  updatedLabel: sampleCustomerWorkspaceData.updatedLabel,
  inboxBadgeCount: inboxBadgeCount(threads),
  threads,
}
