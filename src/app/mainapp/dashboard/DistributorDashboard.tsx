"use client"

import { useCallback, useEffect, useState } from "react"
import {
  AiAgentPerformance,
  CommunicationWorkspace,
  CustomerDetailView,
  CustomerWorkspaceDashboard,
  DistributorWorkspaceSwitch,
  fetchDistributorAiPerformanceData,
  fetchDistributorCommunicationData,
  fetchDistributorCustomerDetail,
  fetchDistributorDashboardData,
  updateDistributorAction,
  type DistributorAiPerformanceData,
  type DistributorCommunicationData,
  type DistributorCustomerDetail,
  type DistributorCustomerWorkspaceData,
  type DistributorWorkspaceId,
  type InlineActionOp,
} from "@/features/dashboard/distributor"
import { fetchOrganizationDashboardData } from "@/features/dashboard/api/dashboardData"
import { DISTRIBUTOR_DASHBOARD_API_INDUSTRY } from "@/features/dashboard/resolveDashboardKind"
import useAuth from "@/store/user"

/**
 * Distributor industry dashboard.
 * Calls GET `/organization/dashboard/data?industry=distributor` on mount (console.log for now).
 * UI still uses mocked workspace data until the API response is mapped.
 */
export default function DistributorDashboard() {
  const { access_token } = useAuth()
  const [workspace, setWorkspace] =
    useState<DistributorWorkspaceId>("customers")

  const [data, setData] = useState<DistributorCustomerWorkspaceData | null>(
    null
  )
  const [commData, setCommData] =
    useState<DistributorCommunicationData | null>(null)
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
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)

  // Real org dashboard API — log response only until mapping is ready.
  useEffect(() => {
    if (!access_token) return

    let cancelled = false

    const loadApi = async () => {
      try {
        const response = await fetchOrganizationDashboardData(access_token, {
          industry: DISTRIBUTOR_DASHBOARD_API_INDUSTRY,
        })
        if (!cancelled) {
          console.log(
            "[DistributorDashboard] /organization/dashboard/data?industry=distributor",
            response
          )
        }
      } catch (err) {
        if (!cancelled) {
          console.error(
            "[DistributorDashboard] Failed to load /organization/dashboard/data",
            err
          )
        }
      }
    }

    loadApi()
    return () => {
      cancelled = true
    }
  }, [access_token])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const [workspaceData, communication, aiPerformance] = await Promise.all(
          [
            fetchDistributorDashboardData(access_token),
            fetchDistributorCommunicationData(access_token),
            fetchDistributorAiPerformanceData(access_token),
          ]
        )
        if (!cancelled) {
          setData(workspaceData)
          setCommData(communication)
          setAiData(aiPerformance)
        }
      } catch (err) {
        console.error("[DistributorDashboard] Failed to load mock data", err)
        if (!cancelled) setError("Failed to load distributor dashboard")
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [access_token])

  useEffect(() => {
    if (!selectedCustomerId) {
      setCustomerDetail(null)
      setDetailError(null)
      setDetailLoading(false)
      return
    }

    let cancelled = false

    const loadDetail = async () => {
      setDetailLoading(true)
      setDetailError(null)
      try {
        const detail = await fetchDistributorCustomerDetail(
          selectedCustomerId,
          access_token
        )
        if (!cancelled) setCustomerDetail(detail)
      } catch (err) {
        console.error(
          "[DistributorDashboard] Failed to load customer detail",
          err
        )
        if (!cancelled) {
          setCustomerDetail(null)
          setDetailError("Failed to load customer details")
        }
      } finally {
        if (!cancelled) setDetailLoading(false)
      }
    }

    loadDetail()
    return () => {
      cancelled = true
    }
  }, [selectedCustomerId, access_token])

  const refreshCustomerDetail = useCallback(
    async (customerId: string) => {
      try {
        const detail = await fetchDistributorCustomerDetail(
          customerId,
          access_token
        )
        setCustomerDetail(detail)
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
    async (actionId: string, op: InlineActionOp) => {
      setBusyActionId(actionId)
      try {
        const nextStatus =
          op === "complete"
            ? "Completed"
            : op === "reject"
              ? "Rejected"
              : op === "snooze"
                ? "Snoozed"
                : "Pending"

        const updated = await updateDistributorAction(
          {
            actionId,
            status: nextStatus,
            due: op === "snooze" ? "Tomorrow" : undefined,
          },
          access_token
        )
        setData(updated)

        if (selectedCustomerId) {
          await refreshCustomerDetail(selectedCustomerId)
        }
      } catch (err) {
        console.error("[DistributorDashboard] Action update failed", err)
      } finally {
        setBusyActionId(null)
      }
    },
    [access_token, selectedCustomerId, refreshCustomerDetail]
  )

  const handleOpenDetails = (customerId: string) => {
    setSelectedCustomerId(customerId)
  }

  const handleBackToWorkspace = () => {
    setSelectedCustomerId(null)
    setCustomerDetail(null)
    setDetailError(null)
  }

  const handleWorkspaceChange = (id: DistributorWorkspaceId) => {
    setWorkspace(id)
    handleBackToWorkspace()
  }

  if (loading) {
    return (
      <div className="flex h-full min-h-[40vh] w-full items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700" />
      </div>
    )
  }

  if (error || !data || !commData || !aiData) {
    return (
      <div className="flex h-full min-h-[40vh] w-full items-center justify-center bg-slate-50 px-4">
        <p className="text-sm text-slate-600">
          {error ?? "No distributor dashboard data available."}
        </p>
      </div>
    )
  }

  const workspaceTabs = [
    { id: "customers" as const, label: "Customer Workspace" },
    {
      id: "communication" as const,
      label: "Communication",
      badge: commData.inboxBadgeCount,
    },
    { id: "ai_performance" as const, label: "AI Agent Performance" },
  ]

  if (selectedCustomerId) {
    if (detailLoading && !customerDetail) {
      return (
        <div className="min-h-full bg-slate-50">
          <div className="px-4 pt-4 sm:px-6">
            <DistributorWorkspaceSwitch
              tabs={workspaceTabs}
              activeId={workspace}
              onChange={handleWorkspaceChange}
            />
          </div>
          <div className="flex min-h-[40vh] w-full items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700" />
          </div>
        </div>
      )
    }

    if (detailError || !customerDetail) {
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
            ← Back to Customer Workspace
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
          backLabel={
            workspace === "communication"
              ? "← Back to Communication"
              : "← Back to Customer Workspace"
          }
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

      {workspace === "customers" ? (
        <CustomerWorkspaceDashboard
          data={data}
          busyActionId={busyActionId}
          onInlineAction={handleInlineAction}
          onOpenDetails={handleOpenDetails}
        />
      ) : null}

      {workspace === "communication" ? (
        <CommunicationWorkspace
          data={commData}
          onOpenCustomer={handleOpenDetails}
        />
      ) : null}

      {workspace === "ai_performance" ? (
        <AiAgentPerformance data={aiData} />
      ) : null}
    </div>
  )
}
