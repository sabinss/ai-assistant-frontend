export type {
  DistributorAction,
  DistributorActionPriority,
  DistributorActionStatus,
  DistributorAiPerformanceData,
  DistributorAiPeriod,
  DistributorAssignee,
  DistributorCallRecord,
  DistributorCommChannel,
  DistributorCommunicationData,
  DistributorContact,
  DistributorCustomer,
  DistributorCustomerDetail,
  DistributorCustomerDetailTab,
  DistributorCustomerStatus,
  DistributorCustomerWorkspaceData,
  DistributorMessage,
  DistributorPriorityFilter,
  DistributorPriorityId,
  DistributorSummaryGroupId,
  DistributorSummaryStat,
  DistributorSummaryTone,
  DistributorWorkspaceId,
} from "./types"

export {
  sampleCustomerWorkspaceData,
  isOpenAction,
  resolveCustomerPriority,
  rebuildWorkspaceDerived,
} from "./data/sampleCustomerWorkspace"
export {
  effectiveOpportunityScore,
  isBackendChurnRisk,
  isBackendDormant,
  isBackendSalesOpportunity,
  isBackendVeryHigh,
  matchesCustomerSearch,
  matchesSummaryGroup,
} from "./utils/customerFilters"
export { sampleCustomerDetailsById } from "./data/sampleCustomerDetails"
export { sampleCommunicationData } from "./data/sampleCommunication"
export { sampleAiPerformanceData } from "./data/sampleAiPerformance"

export {
  fetchDistributorAiPerformanceData,
  fetchDistributorCommunicationData,
  fetchDistributorCustomerDetail,
  fetchDistributorDashboardData,
  updateDistributorAction,
  resetDistributorMockData,
} from "./api/mockDistributorDashboard"
export type { UpdateDistributorActionInput } from "./api/mockDistributorDashboard"

export {
  extractDistributorSummary,
  extractDistributorCustomerDetailRow,
  mapDistributorCustomerDetailFromApi,
  mapDistributorCustomerDetailFromListCustomer,
  mapDistributorCustomers,
  mapDistributorSummaryCards,
  mapDistributorSummaryGroupMemberIds,
  mapDistributorTotalCustomers,
  normalizeCountView,
  resolveCountViewFromApiResponse,
} from "./mapDistributorSummary"
export type {
  DistributorCountView,
  DistributorSummaryApi,
  DistributorSummaryApiCard,
  DistributorSummaryApiCustomer,
} from "./mapDistributorSummary"

export { default as CustomerWorkspaceDashboard } from "./components/CustomerWorkspaceDashboard"
export { default as CustomerDetailView } from "./components/CustomerDetailView"
export { default as CommunicationWorkspace } from "./components/CommunicationWorkspace"
export { default as AiAgentPerformance } from "./components/AiAgentPerformance"
export { default as DistributorWorkspaceSwitch } from "./components/DistributorWorkspaceSwitch"
export type { InlineActionOp } from "./components/CustomerInlineActions"
