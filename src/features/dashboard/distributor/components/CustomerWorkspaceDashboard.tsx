"use client"

import { useMemo, useState } from "react"
import { isOpenAction } from "../data/sampleCustomerWorkspace"
import type {
  DistributorCustomerStatus,
  DistributorCustomerWorkspaceData,
  DistributorPriorityId,
  DistributorSummaryGroupId,
} from "../types"
import {
  matchesCustomerSearch,
  matchesSummaryGroup,
  resolveChipPriorityForGroup,
  resolveCustomerPriority,
  shouldShowPriorityScoreChips,
} from "../utils/customerFilters"
import type { InlineActionOp } from "./CustomerInlineActions"
import CustomerList from "./CustomerList"
import CustomerPriorityTabs from "./CustomerPriorityTabs"
import CustomerSummaryKpis from "./CustomerSummaryKpis"
import CustomerWorkspaceHeader from "./CustomerWorkspaceHeader"

type CustomerWorkspaceDashboardProps = {
  data: DistributorCustomerWorkspaceData
  busyActionId?: string | null
  onInlineAction?: (
    companyId: string,
    op: InlineActionOp,
    actionId?: string
  ) => void
  onOpenDetails?: (customerId: string) => void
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

  const veryHighIds = useMemo(() => {
    const ids = data.summaryGroupMemberIds?.very
    return ids && ids.length > 0 ? new Set(ids) : null
  }, [data.summaryGroupMemberIds])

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

  /** Customers after summary-card / status / team / search — before priority chips. */
  const baseFilteredCustomers = useMemo(() => {
    return data.customers.filter((customer) => {
      const priority = resolveCustomerPriority(customer, veryHighIds)

      if (
        !matchesSummaryGroup(
          customer,
          activeGroupId,
          priority,
          data.summaryGroupMemberIds
        )
      ) {
        return false
      }
      if (statusFilter !== "All" && customer.status !== statusFilter) {
        return false
      }
      // When ticked: show everyone except customers assigned to the AI agent.
      if (teamOnly && /ai\s*agent/i.test(customer.assignedTo)) {
        return false
      }
      if (!matchesCustomerSearch(customer, search)) {
        return false
      }
      return true
    })
  }, [
    data.customers,
    data.summaryGroupMemberIds,
    activeGroupId,
    statusFilter,
    teamOnly,
    search,
    veryHighIds,
  ])

  const showScoreChips = shouldShowPriorityScoreChips(activeGroupId)

  const priorityFilters = useMemo(() => {
    // Total need Attention / Dormant / AI Agent Assigned → All only.
    if (!showScoreChips) {
      return [
        {
          id: "all" as const,
          label: "All",
          count: baseFilteredCustomers.length,
        },
      ]
    }

    // Very High / High / Normal counts from ALL API customers (not card-filtered).
    // Missing scores are skipped (not counted in Normal).
    const counts = { very_high: 0, high: 0, normal: 0 }
    for (const customer of data.customers) {
      const band = resolveChipPriorityForGroup(
        customer,
        activeGroupId,
        veryHighIds
      )
      if (band) counts[band]++
    }
    return [
      { id: "very_high" as const, label: "Very High", count: counts.very_high },
      { id: "high" as const, label: "High", count: counts.high },
      { id: "normal" as const, label: "Normal", count: counts.normal },
    ]
  }, [
    baseFilteredCustomers.length,
    data.customers,
    veryHighIds,
    activeGroupId,
    showScoreChips,
  ])

  const visibleCustomers = useMemo(() => {
    const filtered = activePriorityId
      ? baseFilteredCustomers.filter(
          (customer) =>
            resolveChipPriorityForGroup(
              customer,
              activeGroupId,
              veryHighIds
            ) === activePriorityId
        )
      : baseFilteredCustomers

    return [...filtered].sort((a, b) => {
      const openDelta =
        Number(openCustomerIds.has(b.id)) - Number(openCustomerIds.has(a.id))
      if (openDelta) return openDelta
      const order: DistributorPriorityId[] = ["very_high", "high", "normal"]
      const pa = resolveChipPriorityForGroup(a, activeGroupId, veryHighIds)
      const pb = resolveChipPriorityForGroup(b, activeGroupId, veryHighIds)
      const ia = pa ? order.indexOf(pa) : order.length
      const ib = pb ? order.indexOf(pb) : order.length
      const priorityDelta = ia - ib
      if (priorityDelta) return priorityDelta
      return (
        Math.max(b.churnScore, b.opportunityScore) -
        Math.max(a.churnScore, a.opportunityScore)
      )
    })
  }, [
    baseFilteredCustomers,
    activePriorityId,
    openCustomerIds,
    veryHighIds,
    activeGroupId,
  ])

  const footerLabel = `Showing ${visibleCustomers.length} of ${data.customers.length} customers · ${data.totalSystemCustomers.toLocaleString("en-US")} total system customers`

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
            filters={priorityFilters}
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
            Show Team-Assigned Only
          </label>
        </div>

        <CustomerList
          customers={visibleCustomers}
          actionsByCustomer={actionsByCustomer}
          busyActionId={busyActionId}
          footerLabel={footerLabel}
          onInlineAction={(companyId, op, actionId) =>
            onInlineAction?.(companyId, op, actionId)
          }
          onOpenDetails={onOpenDetails}
        />
      </section>

      {data.listNote ? (
        <p className="mt-4 text-xs text-slate-500">{data.listNote}</p>
      ) : null}
    </div>
  )
}
