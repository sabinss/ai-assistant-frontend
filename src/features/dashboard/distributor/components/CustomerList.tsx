import type { DistributorAction, DistributorCustomer } from "../types"
import type { InlineActionOp } from "./CustomerInlineActions"
import CustomerRow from "./CustomerRow"

type CustomerListProps = {
  customers: DistributorCustomer[]
  actionsByCustomer: Map<string, DistributorAction[]>
  busyActionId?: string | null
  footerLabel: string
  onInlineAction: (actionId: string, op: InlineActionOp) => void
  onOpenDetails?: (customerId: string) => void
}

export default function CustomerList({
  customers,
  actionsByCustomer,
  busyActionId,
  footerLabel,
  onInlineAction,
  onOpenDetails,
}: CustomerListProps) {
  if (customers.length === 0) {
    return (
      <div className="px-5 py-12 text-center text-sm text-slate-500">
        No customers match your filters.
      </div>
    )
  }

  return (
    <>
      <div>
        {customers.map((customer) => (
          <CustomerRow
            key={customer.id}
            customer={customer}
            actions={actionsByCustomer.get(customer.id) ?? []}
            busyActionId={busyActionId}
            onInlineAction={onInlineAction}
            onOpenDetails={onOpenDetails}
          />
        ))}
      </div>
      <div className="border-t border-slate-100 px-4 py-3 text-sm text-slate-500 sm:px-5">
        {footerLabel}
      </div>
    </>
  )
}
