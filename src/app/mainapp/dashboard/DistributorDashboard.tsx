"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AiAgentPerformance,
  // CommunicationWorkspace,
  CustomerDetailView,
  CustomerWorkspaceDashboard,
  DistributorWorkspaceSwitch,
  fetchDistributorAiPerformanceData,
  // fetchDistributorCommunicationData,
  fetchDistributorDashboardData,
  type DistributorAiPerformanceData,
  // type DistributorCommunicationData,
  type DistributorCustomerDetail,
  type DistributorCustomerWorkspaceData,
  type DistributorWorkspaceId,
  type InlineActionOp,
} from "@/features/dashboard/distributor"
import {
  extractDistributorSummary,
  mapDistributorCustomerDetailFromApi,
  mapDistributorCustomerDetailFromListCustomer,
  mapDistributorCustomers,
  mapDistributorSummaryCards,
  mapDistributorSummaryGroupMemberIds,
  mapDistributorTotalCustomers,
  resolveCountViewFromApiResponse,
} from "@/features/dashboard/distributor/mapDistributorSummary"
import {
  fetchDistributorDashboardCustomerByCompanyId,
  fetchOrganizationDashboardData,
  updateDistributorCustomerStatus,
} from "@/features/dashboard/api/dashboardData"
import { DISTRIBUTOR_DASHBOARD_API_INDUSTRY } from "@/features/dashboard/resolveDashboardKind"
import useAuth from "@/store/user"
import { toast } from "react-toastify"

/**
 * Distributor industry dashboard.
 * Customer summary cards come from GET `/organization/dashboard/data?industry=distributor`
 * (`distributorSummary.cards`). List / communication / AI still use mock data for now.
 */
export default function DistributorDashboard() {
  const { access_token } = useAuth()
  const [workspace, setWorkspace] =
    useState<DistributorWorkspaceId>("customers")

  const [data, setData] = useState<DistributorCustomerWorkspaceData | null>(
    null
  )
  // const [commData, setCommData] =
  //   useState<DistributorCommunicationData | null>(null)
  const [aiData, setAiData] = useState<DistributorAiPerformanceData | null>(
    null
  )

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [busyActionId, setBusyActionId] = useState<string | null>(null)

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null
  )
  const [customerDetail, setCustomerDetail] =
    useState<DistributorCustomerDetail | null>(null)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [openingCustomerId, setOpeningCustomerId] = useState<string | null>(
    null
  )

  const applyDistributorApiResponse = useCallback(
    (
      apiResponse: unknown,
      workspaceData: DistributorCustomerWorkspaceData
    ) => {
      console.log(
        "[DistributorDashboard] /organization/dashboard/data?industry=distributor",
        apiResponse
      )

      const distributorSummary = extractDistributorSummary(apiResponse)
      const countView = resolveCountViewFromApiResponse(apiResponse)
      const summaryWithCountView = distributorSummary
        ? {
          ...distributorSummary,
          countView: countView ?? distributorSummary.countView,
        }
        : countView
          ? { countView }
          : null
      const summaryStats = mapDistributorSummaryCards(
        summaryWithCountView,
        countView
      )
      const totalFromApi = mapDistributorTotalCustomers(
        summaryWithCountView,
        countView
      )
      const apiCustomers = mapDistributorCustomers(distributorSummary)
      const summaryGroupMemberIds =
        mapDistributorSummaryGroupMemberIds(distributorSummary)

      const rawCountView = (
        apiResponse as {
          distributorSummary?: { countView?: unknown }
        }
      )?.distributorSummary?.countView
      console.log("[DistributorDashboard] countView → cards", {
        rawCountView,
        countView0: Array.isArray(rawCountView) ? rawCountView[0] : rawCountView,
        resolvedCountView: countView,
        summaryStats: summaryStats.map((s) => ({
          id: s.id,
          label: s.label,
          count: s.count,
        })),
      })

      setData({
        ...workspaceData,
        title: "Customer Dashboard",
        summaryStats:
          countView != null || distributorSummary != null
            ? summaryStats
            : workspaceData.summaryStats,
        totalSystemCustomers:
          totalFromApi > 0
            ? totalFromApi
            : workspaceData.totalSystemCustomers,
        customers:
          apiCustomers.length > 0 ? apiCustomers : workspaceData.customers,
        summaryGroupMemberIds:
          Object.keys(summaryGroupMemberIds).length > 0
            ? summaryGroupMemberIds
            : undefined,
        actions: apiCustomers.length > 0 ? [] : workspaceData.actions,
        listNote:
          apiCustomers.length > 0
            ? "Customer list and summary cards from live distributor dashboard data."
            : workspaceData.listNote,
      })
    },
    []
  )

  const refreshDashboardData = useCallback(async () => {
    if (!access_token) return
    try {
      const [apiResponse, workspaceData] = await Promise.all([
        fetchOrganizationDashboardData(access_token, {
          industry: DISTRIBUTOR_DASHBOARD_API_INDUSTRY,
        }),
        fetchDistributorDashboardData(access_token),
      ])
      applyDistributorApiResponse(apiResponse, workspaceData)
    } catch (err) {
      console.error(
        "[DistributorDashboard] Failed to refetch /organization/dashboard/data",
        err
      )
    }
  }, [access_token, applyDistributorApiResponse])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [apiResponse, workspaceData, aiPerformance] = await Promise.all([
          access_token
            ? fetchOrganizationDashboardData(access_token, {
              industry: DISTRIBUTOR_DASHBOARD_API_INDUSTRY,
            }).catch((err) => {
              console.error(
                "[DistributorDashboard] Failed to load /organization/dashboard/data",
                err
              )
              return null
            })
            : Promise.resolve(null),
          fetchDistributorDashboardData(access_token),
          fetchDistributorAiPerformanceData(access_token),
        ])

        if (cancelled) return

        applyDistributorApiResponse(apiResponse, workspaceData)
        setAiData(aiPerformance)
      } catch (err) {
        console.error("[DistributorDashboard] Failed to load dashboard", err)
        if (!cancelled) setError("Failed to load distributor dashboard")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [access_token, applyDistributorApiResponse])

  const refreshCustomerDetail = useCallback(
    async (customerId: string) => {
      if (!access_token) return
      try {
        const response = await fetchDistributorDashboardCustomerByCompanyId(
          access_token,
          customerId
        )
        console.log(
          "[DistributorDashboard] refresh /organization/dashboard/data/distributor",
          { company_id: customerId, response }
        )
        const detail = mapDistributorCustomerDetailFromApi(response)
        if (detail) setCustomerDetail(detail)
      } catch (err) {
        console.error(
          "[DistributorDashboard] Failed to refresh customer detail",
          err
        )
      }
    },
    [access_token]
  )

  const handleInlineAction = useCallback(
    async (companyId: string, op: InlineActionOp, actionId?: string) => {
      if (op !== "complete" && op !== "reject") return
      if (!access_token) {
        toast.error("Sign-in is required to update status")
        return
      }
      if (!companyId) {
        toast.error("Company id is missing")
        return
      }
      const resolvedActionId = String(actionId ?? "").trim()
      if (!resolvedActionId) {
        toast.error("Action id is missing")
        return
      }

      const customerStatus = op === "complete" ? "Completed" : "Reject"
      setBusyActionId(resolvedActionId)
      try {
        console.log("[DistributorDashboard] Complete/Reject", {
          company_id: companyId,
          action_id: resolvedActionId,
          customer_status: customerStatus,
        })
        await updateDistributorCustomerStatus(access_token, {
          companyId,
          customerStatus,
          actionId: resolvedActionId,
        })
        toast.success(
          customerStatus === "Completed"
            ? "Marked as Complete"
            : "Marked as Reject"
        )

        // Refresh list + summary cards after a successful status update.
        await refreshDashboardData()
        if (selectedCustomerId) {
          await refreshCustomerDetail(selectedCustomerId)
        }
      } catch (err: unknown) {
        console.error("[DistributorDashboard] Status update failed", err)
        const message =
          err &&
          typeof err === "object" &&
          "response" in err &&
          (err as { response?: { data?: { message?: string } } }).response?.data
            ?.message
        toast.error(
          typeof message === "string" && message.trim()
            ? message
            : `Failed to mark as ${customerStatus}`
        )
      } finally {
        setBusyActionId(null)
      }
    },
    [
      access_token,
      selectedCustomerId,
      refreshCustomerDetail,
      refreshDashboardData,
    ]
  )

  const handleOpenDetails = useCallback(
    async (customerId: string) => {
      setDetailError(null)

      const listCustomer = data?.customers.find((c) => c.id === customerId)

      // Navigate immediately from list-row data so a mapper/network miss
      // never blocks the detail screen when we already know the customer.
      if (listCustomer) {
        setCustomerDetail(
          mapDistributorCustomerDetailFromListCustomer(listCustomer)
        )
        setSelectedCustomerId(customerId)
      } else {
        setOpeningCustomerId(customerId)
      }

      if (!access_token) {
        if (!listCustomer) {
          setDetailError("Sign-in is required to load customer details.")
          setOpeningCustomerId(null)
        }
        return
      }

      try {
        // company_id on list rows is stored as customer.id from the API mapper.
        const response = await fetchDistributorDashboardCustomerByCompanyId(
          access_token,
          customerId
        )
        console.log(
          "[DistributorDashboard] /organization/dashboard/data/distributor",
          { company_id: customerId, response }
        )

        const detail = mapDistributorCustomerDetailFromApi(response)
        if (detail) {
          setCustomerDetail(detail)
          setSelectedCustomerId(customerId)
          setDetailError(null)
          return
        }

        console.warn(
          "[DistributorDashboard] Detail API returned data but mapper found no customer row",
          response
        )

        if (!listCustomer) {
          setDetailError("Customer details are unavailable.")
        }
      } catch (err) {
        console.error(
          "[DistributorDashboard] Failed to load /organization/dashboard/data/distributor",
          err
        )

        // Keep list-backed detail if we already opened it; only surface
        // the failure when there was nothing to fall back to.
        if (!listCustomer) {
          setDetailError("Failed to load customer details")
        }
      } finally {
        setOpeningCustomerId(null)
      }
    },
    [access_token, data?.customers]
  )

  const handleBackToWorkspace = () => {
    setSelectedCustomerId(null)
    setCustomerDetail(null)
    setDetailError(null)
    setOpeningCustomerId(null)
  }

  const handleWorkspaceChange = (id: DistributorWorkspaceId) => {
    setWorkspace(id)
    handleBackToWorkspace()
  }

  if (loading || openingCustomerId) {
    return (
      <div className="flex h-full min-h-[40vh] w-full items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700" />
      </div>
    )
  }

  if (error || !data || !aiData) {
    return (
      <div className="flex h-full min-h-[40vh] w-full items-center justify-center bg-slate-50 px-4">
        <p className="text-sm text-slate-600">
          {error ?? "No distributor dashboard data available."}
        </p>
      </div>
    )
  }

  const workspaceTabs = [
    { id: "customers" as const, label: "Customer Dashboard" },
    // {
    //   id: "communication" as const,
    //   label: "Communication",
    //   badge: commData.inboxBadgeCount,
    // },
    { id: "ai_performance" as const, label: "AI Agent Performance" },
  ]

  if (selectedCustomerId) {
    if (!customerDetail) {
      return (
        <div className="min-h-full bg-slate-50 px-4 py-4 sm:px-6">
          <DistributorWorkspaceSwitch
            tabs={workspaceTabs}
            activeId={workspace}
            onChange={handleWorkspaceChange}
          />
          <button
            type="button"
            onClick={handleBackToWorkspace}
            className="mt-2 text-sm font-semibold text-blue-700 hover:underline"
          >
            ← Back to Customer Dashboard
          </button>
          <p className="mt-4 text-sm text-slate-600">
            {detailError ?? "Customer details are unavailable."}
          </p>
        </div>
      )
    }

    return (
      <div className="min-h-full bg-slate-50">
        <div className="px-4 pt-4 sm:px-6">
          <DistributorWorkspaceSwitch
            tabs={workspaceTabs}
            activeId={workspace}
            onChange={handleWorkspaceChange}
          />
        </div>
        <CustomerDetailView
          detail={customerDetail}
          busyActionId={busyActionId}
          onBack={handleBackToWorkspace}
          backLabel="← Back to Customer Dashboard"
          onInlineAction={handleInlineAction}
        />
      </div>
    )
  }

  return (
    <div className="min-h-full bg-slate-50">
      <div className="px-4 pt-4 sm:px-6">
        <DistributorWorkspaceSwitch
          tabs={workspaceTabs}
          activeId={workspace}
          onChange={handleWorkspaceChange}
        />
      </div>

      {detailError && !selectedCustomerId ? (
        <div className="mx-4 mt-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6">
          {detailError}
        </div>
      ) : null}

      {workspace === "customers" ? (
        <CustomerWorkspaceDashboard
          data={data}
          busyActionId={busyActionId}
          onInlineAction={handleInlineAction}
          onOpenDetails={handleOpenDetails}
        />
      ) : null}

      {/* {workspace === "communication" ? (
        <CommunicationWorkspace
          data={commData}
          onOpenCustomer={handleOpenDetails}
        />
      ) : null} */}

      {workspace === "ai_performance" ? (
        <AiAgentPerformance data={aiData} />
      ) : null}
    </div>
  )
}
