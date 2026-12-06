"use client"

import { useMemo, useState } from "react"
import type {
  DistributorCustomerDetail,
  DistributorCustomerDetailTab,
} from "../types"
import type { InlineActionOp } from "./CustomerInlineActions"
import CustomerDetailActionsTab from "./CustomerDetailActionsTab"
import CustomerDetailContactsTab from "./CustomerDetailContactsTab"
import CustomerDetailConversationTab from "./CustomerDetailConversationTab"
import CustomerDetailDetailsTab from "./CustomerDetailDetailsTab"
import CustomerDetailHeader from "./CustomerDetailHeader"
import CustomerDetailTabs from "./CustomerDetailTabs"

type CustomerDetailViewProps = {
  detail: DistributorCustomerDetail
  busyActionId?: string | null
  onBack: () => void
  backLabel?: string
  onInlineAction?: (actionId: string, op: InlineActionOp) => void
}

export default function CustomerDetailView({
  detail,
  busyActionId,
  onBack,
  backLabel,
  onInlineAction,
}: CustomerDetailViewProps) {
  const [activeTab, setActiveTab] =
    useState<DistributorCustomerDetailTab>("details")

  const tabs = useMemo(
    () => [
      { id: "details" as const, label: "Details" },
      {
        id: "contacts" as const,
        label: "Contacts",
        count: detail.contacts.length,
      },
      {
        id: "actions" as const,
        label: "Actions",
        count: detail.actions.length,
      },
      {
        id: "texts" as const,
        label: "Texts",
        count: detail.messages.texts.length,
      },
      {
        id: "calls" as const,
        label: "Calls",
        count: detail.messages.calls.length,
      },
      {
        id: "emails" as const,
        label: "Emails",
        count: detail.messages.emails.length,
      },
      {
        id: "whatsapp" as const,
        label: "WhatsApp",
        count: detail.messages.whatsapp.length,
      },
    ],
    [detail]
  )

  return (
    <div className="w-full py-4 pl-1 pr-4 sm:pr-6">
      <CustomerDetailHeader
        customer={detail.customer}
        customerSince={detail.customerSince}
        onBack={onBack}
        backLabel={backLabel}
      />

      <div className="mt-5">
        <CustomerDetailTabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      <div className="mt-5">
        {activeTab === "details" ? (
          <CustomerDetailDetailsTab
            detail={detail}
            onOpenConversation={() =>
              setActiveTab(
                detail.customer.id === "cust_sunrise" ? "texts" : "emails"
              )
            }
          />
        ) : null}

        {activeTab === "contacts" ? (
          <CustomerDetailContactsTab
            companyName={detail.customer.companyName}
            contacts={detail.contacts}
          />
        ) : null}

        {activeTab === "actions" ? (
          <CustomerDetailActionsTab
            actions={detail.actions}
            companyName={detail.customer.companyName}
            busyActionId={busyActionId}
            onInlineAction={(actionId, op) => onInlineAction?.(actionId, op)}
          />
        ) : null}

        {activeTab === "texts" ? (
          <CustomerDetailConversationTab
            channel="texts"
            contactName={detail.customer.primaryContact}
            companyName={detail.customer.companyName}
            messages={detail.messages.texts}
            calls={detail.messages.calls}
          />
        ) : null}

        {activeTab === "calls" ? (
          <CustomerDetailConversationTab
            channel="calls"
            contactName={detail.customer.primaryContact}
            companyName={detail.customer.companyName}
            messages={[]}
            calls={detail.messages.calls}
          />
        ) : null}

        {activeTab === "emails" ? (
          <CustomerDetailConversationTab
            channel="emails"
            contactName={detail.customer.primaryContact}
            companyName={detail.customer.companyName}
            messages={detail.messages.emails}
            calls={detail.messages.calls}
          />
        ) : null}

        {activeTab === "whatsapp" ? (
          <CustomerDetailConversationTab
            channel="whatsapp"
            contactName={detail.customer.primaryContact}
            companyName={detail.customer.companyName}
            messages={detail.messages.whatsapp}
            calls={detail.messages.calls}
          />
        ) : null}
      </div>
    </div>
  )
}
