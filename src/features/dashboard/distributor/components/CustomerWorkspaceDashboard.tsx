"use client"

import { useMemo, useState } from "react"
import {
  isOpenAction,
  resolveCustomerPriority,
} from "../data/sampleCustomerWorkspace"
import type {
  DistributorCustomer,
  DistributorCustomerStatus,
  DistributorCustomerWorkspaceData,
  DistributorPriorityId,
  DistributorSummaryGroupId,
} from "../types"
import type { InlineActionOp } from "./CustomerInlineActions"
import CustomerList from "./CustomerList"
import CustomerPriorityTabs from "./CustomerPriorityTabs"
import CustomerSummaryKpis from "./CustomerSummaryKpis"
import CustomerWorkspaceHeader from "./CustomerWorkspaceHeader"

const TEAM_ASSIGNEES = new Set(["Sales rep", "Sales manager"])

type CustomerWorkspaceDashboardProps = {
  data: DistributorCustomerWorkspaceData
  busyActionId?: string | null
  onInlineAction?: (actionId: string, op: InlineActionOp) => void
  onOpenDetails?: (customerId: string) => void
}

function matchesGroup(
  customer: DistributorCustomer,
  groupId: DistributorSummaryGroupId,
  hasOpen: boolean,
  priority: DistributorPriorityId
): boolean {
  switch (groupId) {
    case "very":
      return hasOpen && priority === "very_high"
    case "risk":
      return customer.churnScore >= 65
    case "opp":
      return customer.opportunityScore >= 70
    case "dormant":
      return customer.status === "Dormant"
    case "aiassigned":
      return customer.assignedTo === "AI agent"
    case "all":
    default:
      return true
  }
}

export default function CustomerWorkspaceDashboard({
  data,
  busyActionId,
  onInlineAction,
  onOpenDetails,
}: CustomerWorkspaceDashboardProps) {
  const [activeGroupId, setActiveGroupId] =
    useState<DistributorSummaryGroupId>("all")
  const [activePriorityId, setActivePriorityId] =
    useState<DistributorPriorityId | null>(null)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<
    "All" | DistributorCustomerStatus
  >("All")
  const [teamOnly, setTeamOnly] = useState(false)

  const actionsByCustomer = useMemo(() => {
    const map = new Map<string, typeof data.actions>()
    for (const action of data.actions) {
      const list = map.get(action.customerId) ?? []
      list.push(action)
      map.set(action.customerId, list)
    }
    return map
  }, [data.actions])

  const openCustomerIds = useMemo(() => {
    const ids = new Set<string>()
    for (const action of data.actions) {
      if (isOpenAction(action.status)) ids.add(action.customerId)
    }
    return ids
  }, [data.actions])

  const visibleCustomers = useMemo(() => {
    const q = search.trim().toLowerCase()

    return data.customers
      .filter((customer) => {
        const hasOpen = openCustomerIds.has(customer.id)
        const priority = resolveCustomerPriority(customer)

        if (!matchesGroup(customer, activeGroupId, hasOpen, priority)) {
          return false
        }
        if (activePriorityId && !(hasOpen && priority === activePriorityId)) {
          return false
        }
        if (statusFilter !== "All" && customer.status !== statusFilter) {
          return false
        }
        if (teamOnly && !TEAM_ASSIGNEES.has(customer.assignedTo)) {
          return false
        }
        if (q) {
          const haystack =
            `${customer.companyName} ${customer.primaryContact} ${customer.customerType}`.toLowerCase()
          if (!haystack.includes(q)) return false
        }
        return true
      })
      .sort((a, b) => {
        const openDelta =
          Number(openCustomerIds.has(b.id)) - Number(openCustomerIds.has(a.id))
        if (openDelta) return openDelta
        const order: DistributorPriorityId[] = ["very_high", "high", "normal"]
        const pa = resolveCustomerPriority(a)
        const pb = resolveCustomerPriority(b)
        const priorityDelta = order.indexOf(pa) - order.indexOf(pb)
        if (priorityDelta) return priorityDelta
        return (
          Math.max(b.churnScore, b.opportunityScore) -
          Math.max(a.churnScore, a.opportunityScore)
        )
      })
  }, [
    data.customers,
    openCustomerIds,
    activeGroupId,
    activePriorityId,
    statusFilter,
    teamOnly,
    search,
  ])

  const footerLabel = `Showing ${visibleCustomers.length} of ${data.customers.length} detailed demo customers · ${openCustomerIds.size} customers with open actions · ${data.totalSystemCustomers.toLocaleString("en-US")} total system customers`

  const handleGroupChange = (groupId: DistributorSummaryGroupId) => {
    setActiveGroupId(groupId)
    setActivePriorityId(null)
  }

  return (
    <div className="w-full py-4 pl-1 pr-4 sm:pr-6">
      <CustomerWorkspaceHeader
        title={data.title}
        subtitle={data.subtitle}
        orgName={data.orgName}
        updatedLabel={data.updatedLabel}
      />

      <div className="mt-6">
        <CustomerSummaryKpis
          stats={data.summaryStats}
          activeGroupId={activeGroupId}
          onGroupChange={handleGroupChange}
        />
      </div>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:flex-wrap sm:items-center sm:px-5">
          <CustomerPriorityTabs
            filters={data.priorityFilters}
            activeFilterId={activePriorityId}
            onChange={setActivePriorityId}
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers"
            aria-label="Search customers"
            className="min-w-[160px] flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30 sm:max-w-[220px]"
          />

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as "All" | DistributorCustomerStatus
              )
            }
            aria-label="Customer status"
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
          >
            <option value="All">All</option>
            <option value="Active">Active</option>
            <option value="At risk">At risk</option>
            <option value="Dormant">Dormant</option>
          </select>

          <label className="flex items-center gap-2 text-sm text-slate-500 sm:ml-auto">
            <input
              type="checkbox"
              checked={teamOnly}
              onChange={(e) => setTeamOnly(e.target.checked)}
              className="accent-blue-700"
            />
            Show team-assigned only
          </label>
        </div>

        <CustomerList
          customers={visibleCustomers}
          actionsByCustomer={actionsByCustomer}
          busyActionId={busyActionId}
          footerLabel={footerLabel}
          onInlineAction={(actionId, op) => onInlineAction?.(actionId, op)}
          onOpenDetails={onOpenDetails}
        />
      </section>

      <p className="mt-4 text-xs text-slate-500">
        {data.listNote} Sample figures are illustrative — replace the mock API
        with a live endpoint when ready.
      </p>
    </div>
  )
}
