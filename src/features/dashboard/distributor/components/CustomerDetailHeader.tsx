import {
  resolveCustomerPriority,
} from "../data/sampleCustomerWorkspace"
import type { DistributorCustomer } from "../types"
import CustomerPill from "./CustomerPill"

const PRIORITY_LABEL = {
  very_high: "Very High",
  high: "High",
  normal: "Normal",
} as const

type CustomerDetailHeaderProps = {
  customer: DistributorCustomer
  customerSince: string
  onBack: () => void
  backLabel?: string
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase()
}

export default function CustomerDetailHeader({
  customer,
  customerSince,
  onBack,
  backLabel = "← Back to Customer Dashboard",
}: CustomerDetailHeaderProps) {
  const priority = resolveCustomerPriority(customer)
  const statusTone =
    customer.status === "At risk"
      ? "danger"
      : customer.status === "Active"
        ? "success"
        : "warning"

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="text-sm font-semibold text-blue-700 hover:underline"
      >
        {backLabel}
      </button>

      <div className="mt-4 flex items-start gap-3 sm:gap-4">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-blue-50 text-base font-bold text-blue-700 sm:h-14 sm:w-14 sm:text-lg">
          {initials(customer.companyName)}
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-[1.65rem]">
            {customer.companyName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {customer.customerType} · Customer since {customerSince} · Assigned
            to {customer.assignedTo}
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <CustomerPill
              label={`${PRIORITY_LABEL[priority]} priority`}
              tone={priority === "very_high" ? "danger" : "warning"}
            />
            <CustomerPill label={customer.status} tone={statusTone} />
          </div>
        </div>
      </div>
    </div>
  )
}
