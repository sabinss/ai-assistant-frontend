export type { DashboardKind, OrganizationIndustry } from "./types"
export {
  DENTAL_CLINIC_INDUSTRY,
  DISTRIBUTOR_INDUSTRY,
  DISTRIBUTOR_DASHBOARD_API_INDUSTRY,
  isDentalClinicIndustry,
  isDistributorIndustry,
  normalizeIndustry,
  resolveDashboardKind,
} from "./resolveDashboardKind"
export { fetchOrganizationIndustry } from "./api/organizationIndustry"
export {
  fetchOrganizationDashboardData,
  fetchDistributorDashboardCustomerByCompanyId,
} from "./api/dashboardData"
export { useOrganizationIndustry } from "./hooks/useOrganizationIndustry"
export {
  PatientPrioritiesDashboard,
  samplePatientPrioritiesData,
} from "./dental"
export type {
  PatientPrioritiesDashboardData,
  PatientPriorityItem,
} from "./dental"
export {
  CustomerDetailView,
  CustomerWorkspaceDashboard,
  CommunicationWorkspace,
  AiAgentPerformance,
  fetchDistributorCustomerDetail,
  fetchDistributorDashboardData,
  sampleCustomerWorkspaceData,
} from "./distributor"
export type {
  DistributorCustomerWorkspaceData,
  DistributorCustomerDetail,
  DistributorCustomer,
} from "./distributor"
