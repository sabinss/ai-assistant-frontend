"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  fetchActivityCompanyById,
  fetchActivityEmailPageById,
} from "@/features/activity/api/activityApi"
import EmailMessageCard from "@/features/activity/components/EmailMessageCard"
import MessageThread from "@/features/activity/components/MessageThread"
import { mapActivityMessagesToThread } from "@/features/activity/mapActivityMessages"
import type {
  ActivityEmailDetail,
  ThreadMessage,
} from "@/features/activity/types"
import useAuth from "@/store/user"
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

const EMAIL_PAGE_SIZE = 10

type CustomerDetailViewProps = {
  detail: DistributorCustomerDetail
  busyActionId?: string | null
  onBack: () => void
  backLabel?: string
  onInlineAction?: (
    companyId: string,
    op: InlineActionOp,
    actionId?: string
  ) => void
}

export default function CustomerDetailView({
  detail,
  busyActionId,
  onBack,
  backLabel,
  onInlineAction,
}: CustomerDetailViewProps) {
  const { access_token } = useAuth()
  const [activeTab, setActiveTab] =
    useState<DistributorCustomerDetailTab>("details")
  const [textMessages, setTextMessages] = useState<ThreadMessage[]>([])
  const [textsLoading, setTextsLoading] = useState(false)
  const [textsError, setTextsError] = useState<string | null>(null)
  const [emails, setEmails] = useState<ActivityEmailDetail[]>([])
  const [emailsLoading, setEmailsLoading] = useState(false)
  const [emailsError, setEmailsError] = useState<string | null>(null)
  const [emailsTotal, setEmailsTotal] = useState(0)
  const [emailsPage, setEmailsPage] = useState(0)
  const [emailsHasNext, setEmailsHasNext] = useState(false)
  const [emailsLoadingMore, setEmailsLoadingMore] = useState(false)
  const [emailsLoadMoreError, setEmailsLoadMoreError] = useState(false)
  const emailRequestRef = useRef(0)
  const emailsSentinelRef = useRef<HTMLDivElement>(null)

  const companyId = detail.customer.id

  const loadTexts = useCallback(async () => {
    if (!companyId) {
      setTextMessages([])
      setTextsError("Company id is missing")
      return
    }
    if (!access_token) {
      setTextMessages([])
      setTextsError("Sign-in is required to load texts")
      return
    }

    try {
      setTextsLoading(true)
      setTextsError(null)
      // Same as Activity: GET /activity/company/:companyId
      const messages = await fetchActivityCompanyById(companyId, access_token)
      console.log(
        "[DistributorCustomerDetail] /activity/company/:companyId",
        { company_id: companyId, messages }
      )
      setTextMessages(
        mapActivityMessagesToThread(
          messages,
          detail.customer.companyName || detail.customer.primaryContact
        )
      )
    } catch (err) {
      console.error(
        "[DistributorCustomerDetail] Failed to load texts",
        err
      )
      setTextMessages([])
      setTextsError("Failed to load text messages")
    } finally {
      setTextsLoading(false)
    }
  }, [
    access_token,
    companyId,
    detail.customer.companyName,
    detail.customer.primaryContact,
  ])

  const loadEmails = useCallback(
    async (page = 1) => {
      // Ignore responses from a previous customer or a superseded request.
      const requestId = ++emailRequestRef.current
      const isFirstPage = page === 1

      if (isFirstPage) {
        setEmails([])
        setEmailsTotal(0)
        setEmailsPage(0)
        setEmailsHasNext(false)
        setEmailsLoadingMore(false)
        setEmailsLoadMoreError(false)
      }
      if (!companyId || !access_token) {
        setEmailsLoading(false)
        setEmailsError(
          companyId
            ? "Sign-in is required to load emails"
            : "Company id is missing"
        )
        return
      }

      try {
        if (isFirstPage) {
          setEmailsLoading(true)
          setEmailsError(null)
        } else {
          setEmailsLoadingMore(true)
          setEmailsLoadMoreError(false)
        }
        const result = await fetchActivityEmailPageById(
          companyId,
          { page, limit: EMAIL_PAGE_SIZE },
          access_token
        )
        if (requestId !== emailRequestRef.current) return

        setEmails((prev) => {
          if (isFirstPage) return result.emails
          const seen = new Set(prev.map((email) => email.id))
          return [
            ...prev,
            ...result.emails
              // Rows without an id get an index-based one; keep it unique per page.
              .map((email) =>
                /^email-\d+$/.test(email.id)
                  ? { ...email, id: `${email.id}-p${page}` }
                  : email
              )
              .filter((email) => !seen.has(email.id)),
          ]
        })
        setEmailsTotal(result.totalRecords)
        setEmailsPage(page)
        setEmailsHasNext(result.hasNextPage)
      } catch (err) {
        if (requestId !== emailRequestRef.current) return
        console.error("[DistributorCustomerDetail] Failed to load emails", err)
        if (isFirstPage) setEmailsError("Failed to load emails")
        else setEmailsLoadMoreError(true)
      } finally {
        if (requestId === emailRequestRef.current) {
          setEmailsLoading(false)
          setEmailsLoadingMore(false)
        }
      }
    },
    [access_token, companyId]
  )

  // Load the next page of emails when the end of the list scrolls into view.
  useEffect(() => {
    const sentinel = emailsSentinelRef.current
    if (
      activeTab !== "emails" ||
      !sentinel ||
      !emailsHasNext ||
      emailsLoadingMore ||
      emailsLoadMoreError
    ) {
      return
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect()
        void loadEmails(emailsPage + 1)
      }
    })
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [
    activeTab,
    emailsHasNext,
    emailsLoadMoreError,
    emailsLoadingMore,
    emailsPage,
    loadEmails,
  ])

  // Prefetch texts + emails as soon as customer detail opens (same APIs as Activity).
  useEffect(() => {
    void loadTexts()
    void loadEmails()
  }, [loadEmails, loadTexts])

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
        count: textMessages.length,
      },
      {
        id: "calls" as const,
        label: "Calls",
        count: detail.messages.calls.length,
      },
      {
        id: "emails" as const,
        label: "Emails",
        count: emailsTotal,
      },
      {
        id: "whatsapp" as const,
        label: "WhatsApp",
        count: detail.messages.whatsapp.length,
      },
    ],
    [detail, emailsTotal, textMessages.length]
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
            onOpenConversation={() => setActiveTab("texts")}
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
            onInlineAction={(companyId, op, actionId) =>
              onInlineAction?.(companyId, op, actionId)
            }
          />
        ) : null}

        {activeTab === "texts" ? (
          <section className="flex min-h-[420px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
              <h2 className="text-base font-semibold text-slate-900">
                Text messages
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Conversation with {detail.customer.primaryContact} ·{" "}
                {detail.customer.companyName}
              </p>
            </div>
            {textsError ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-10 text-center">
                <p className="text-sm text-rose-600">{textsError}</p>
                <button
                  type="button"
                  onClick={() => void loadTexts()}
                  className="rounded-md bg-blue-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-800"
                >
                  Retry
                </button>
              </div>
            ) : (
              <MessageThread messages={textMessages} loading={textsLoading} />
            )}
          </section>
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
          <section className="flex min-h-[420px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
              <h2 className="text-base font-semibold text-slate-900">Emails</h2>
              <p className="mt-1 text-sm text-slate-500">
                Email thread for {detail.customer.companyName}
              </p>
            </div>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {emailsError ? (
                <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
                  <p className="text-sm text-rose-600">{emailsError}</p>
                  <button
                    type="button"
                    onClick={() => void loadEmails()}
                    className="rounded-md bg-blue-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-800"
                  >
                    Retry
                  </button>
                </div>
              ) : emailsLoading ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  Loading emails…
                </p>
              ) : emails.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No emails found
                </p>
              ) : (
                <>
                  {emails.map((emailItem) => (
                    <EmailMessageCard key={emailItem.id} email={emailItem} />
                  ))}
                  <div ref={emailsSentinelRef} className="h-1" aria-hidden />
                  {emailsLoadingMore ? (
                    <p className="py-3 text-center text-sm text-slate-500">
                      Loading more emails…
                    </p>
                  ) : null}
                  {emailsLoadMoreError ? (
                    <div className="flex items-center justify-center gap-3 py-3">
                      <p className="text-sm text-rose-600">
                        Failed to load more emails
                      </p>
                      <button
                        type="button"
                        onClick={() => void loadEmails(emailsPage + 1)}
                        className="rounded-md bg-blue-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-800"
                      >
                        Retry
                      </button>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </section>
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
