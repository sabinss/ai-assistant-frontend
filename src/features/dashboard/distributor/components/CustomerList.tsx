import type { DistributorAction, DistributorCustomer } from "../types"
import type { InlineActionOp } from "./CustomerInlineActions"
import CustomerRow, { CUSTOMER_ROW_GRID_CLASS } from "./CustomerRow"

type CustomerListProps = {
  customers: DistributorCustomer[]
  actionsByCustomer: Map<string, DistributorAction[]>
  busyActionId?: string | null
  footerLabel: string
  onInlineAction: (
    companyId: string,
    op: InlineActionOp,
    actionId?: string
  ) => void
  onOpenDetails?: (customerId: string) => void
}

const HEADER_CELL =
  "text-[11px] font-semibold uppercase tracking-wide text-slate-500"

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
      <div
        className={`${CUSTOMER_ROW_GRID_CLASS} border-b border-slate-100 bg-slate-50/80 px-4 py-3 sm:px-5`}
        role="row"
      >
        <div className={HEADER_CELL}>Customer</div>
        <div className={HEADER_CELL}>Why this customer needs attention</div>
        <div className={HEADER_CELL}>Next open action</div>
        <div className={HEADER_CELL}>Assigned to</div>
        <div className={HEADER_CELL}>Actions</div>
      </div>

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
