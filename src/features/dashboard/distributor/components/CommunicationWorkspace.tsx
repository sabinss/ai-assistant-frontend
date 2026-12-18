"use client"

import { useMemo, useState } from "react"
import type {
  DistributorCallRecord,
  DistributorCommChannel,
  DistributorCommunicationData,
  DistributorCommunicationThread,
  DistributorMessage,
} from "../types"
import CustomerPill from "./CustomerPill"
import CustomerWorkspaceHeader from "./CustomerWorkspaceHeader"

type CommunicationWorkspaceProps = {
  data: DistributorCommunicationData
  onOpenCustomer?: (customerId: string) => void
}

const CHANNELS: {
  id: DistributorCommChannel
  label: string
  fullLabel: string
}[] = [
  { id: "texts", label: "Texts", fullLabel: "Text messages" },
  { id: "calls", label: "Calls", fullLabel: "Phone calls" },
  { id: "emails", label: "Emails", fullLabel: "Emails" },
  { id: "whatsapp", label: "WhatsApp", fullLabel: "WhatsApp" },
]

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase()
}

function channelMessages(
  thread: DistributorCommunicationThread,
  channel: DistributorCommChannel
): DistributorMessage[] | DistributorCallRecord[] {
  if (channel === "calls") return thread.calls
  if (channel === "emails") return thread.emails
  if (channel === "whatsapp") return thread.whatsapp
  return thread.texts
}

function needsReply(
  thread: DistributorCommunicationThread,
  channel: DistributorCommChannel
): boolean {
  if (channel === "calls") {
    const last = thread.calls[thread.calls.length - 1]
    return Boolean(last && last.status !== "Completed")
  }
  const messages = channelMessages(thread, channel) as DistributorMessage[]
  const last = messages[messages.length - 1]
  return last?.direction === "in"
}

function latestSnippet(
  thread: DistributorCommunicationThread,
  channel: DistributorCommChannel
): string {
  if (channel === "calls") {
    const last = thread.calls[thread.calls.length - 1]
    if (!last) return "No activity yet"
    return `${last.direction === "out" ? "Outgoing" : "Incoming"} call · ${last.status}`
  }
  const messages = channelMessages(thread, channel) as DistributorMessage[]
  const last = messages[messages.length - 1]
  return last?.body ?? "No activity yet"
}

function formatCallDuration(sec: number): string {
  return `${Math.floor(sec / 60)}m ${sec % 60}s`
}

export default function CommunicationWorkspace({
  data,
  onOpenCustomer,
}: CommunicationWorkspaceProps) {
  const [channel, setChannel] = useState<DistributorCommChannel>("texts")
  const [search, setSearch] = useState("")
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null
  )

  const channelCounts = useMemo(() => {
    const counts: Record<DistributorCommChannel, number> = {
      texts: 0,
      calls: 0,
      emails: 0,
      whatsapp: 0,
    }
    for (const thread of data.threads) {
      if (thread.texts.length) counts.texts++
      if (thread.calls.length) counts.calls++
      if (thread.emails.length) counts.emails++
      if (thread.whatsapp.length) counts.whatsapp++
    }
    return counts
  }, [data.threads])

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return data.threads
      .map((thread) => ({
        thread,
        messages: channelMessages(thread, channel),
      }))
      .filter(({ thread, messages }) => {
        if (!messages.length) return false
        if (!q) return true
        const haystack =
          `${thread.companyName} ${thread.primaryContact} ${thread.customerType}`.toLowerCase()
        return haystack.includes(q)
      })
      .sort((a, b) => {
        const aNeeds = needsReply(a.thread, channel) ? 1 : 0
        const bNeeds = needsReply(b.thread, channel) ? 1 : 0
        if (bNeeds !== aNeeds) return bNeeds - aNeeds
        const aDate = String(
          (a.messages[a.messages.length - 1] as { date?: string })?.date ?? ""
        )
        const bDate = String(
          (b.messages[b.messages.length - 1] as { date?: string })?.date ?? ""
        )
        return bDate.localeCompare(aDate) || a.thread.companyName.localeCompare(b.thread.companyName)
      })
  }, [data.threads, channel, search])

  const selected =
    rows.find((row) => row.thread.customerId === selectedCustomerId)?.thread ??
    rows[0]?.thread ??
    null

  const channelMeta = CHANNELS.find((c) => c.id === channel)!

  return (
    <div className="w-full py-4 pl-1 pr-4 sm:pr-6">
      <CustomerWorkspaceHeader
        title={data.title}
        subtitle={data.subtitle}
        orgName={data.orgName}
        updatedLabel={data.updatedLabel}
      />

      <div className="mt-5 flex flex-wrap gap-2">
        {CHANNELS.map((item) => {
          const active = item.id === channel
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setChannel(item.id)
                setSelectedCustomerId(null)
              }}
              className={[
                "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition",
                active
                  ? "bg-blue-700 text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50",
              ].join(" ")}
            >
              {item.label}
              <span
                className={[
                  "rounded-full px-1.5 py-0.5 text-[11px] font-semibold",
                  active
                    ? "bg-white/20 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-500",
                ].join(" ")}
              >
                {channelCounts[item.id]}
              </span>
            </button>
          )
        })}
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(270px,320px)_minmax(0,1fr)] lg:items-start">
        <aside className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by customer or contact"
            aria-label="Search customers in communication center"
            className="mb-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
          />
          <p className="mb-2 px-1 text-sm text-slate-500">
            {rows.length} customers with {channelMeta.fullLabel.toLowerCase()}{" "}
            history
          </p>
          <div className="flex max-h-[70vh] flex-col gap-1.5 overflow-auto">
            {rows.length === 0 ? (
              <p className="px-2 py-8 text-center text-sm text-slate-500">
                No customers match the selected channel or search.
              </p>
            ) : (
              rows.map(({ thread, messages }) => {
                const active = selected?.customerId === thread.customerId
                const last = messages[messages.length - 1] as
                  | { date?: string }
                  | undefined
                return (
                  <button
                    key={thread.customerId}
                    type="button"
                    onClick={() => setSelectedCustomerId(thread.customerId)}
                    aria-pressed={active}
                    className={[
                      "grid w-full grid-cols-[42px_minmax(0,1fr)] gap-3 rounded-xl border px-2.5 py-3 text-left transition",
                      active
                        ? "border-slate-200 bg-blue-50/60"
                        : "border-transparent hover:border-slate-200 hover:bg-slate-50",
                    ].join(" ")}
                  >
                    <span className="grid h-[42px] w-[42px] place-items-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">
                      {initials(thread.companyName)}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-slate-900">
                        {thread.companyName}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {thread.primaryContact}
                        {last?.date ? ` · ${last.date}` : ""}
                      </span>
                      <span className="mt-1 line-clamp-2 text-sm text-slate-500">
                        {latestSnippet(thread, channel)}
                      </span>
                      <span className="mt-1.5 flex flex-wrap gap-1.5">
                        {needsReply(thread, channel) ? (
                          <CustomerPill label="Needs reply" tone="warning" />
                        ) : null}
                        <CustomerPill
                          label={`${messages.length} ${
                            messages.length === 1 ? "record" : "records"
                          }`}
                        />
                      </span>
                    </span>
                  </button>
                )
              })
            )}
          </div>
        </aside>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {!selected ? (
            <div className="px-5 py-16 text-center text-sm text-slate-500">
              No communication history is available for this selection.
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
                <div className="flex gap-3">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-blue-50 text-base font-bold text-blue-700">
                    {initials(selected.companyName)}
                  </span>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">
                      {selected.companyName}
                    </h2>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {selected.primaryContact} · {selected.customerType} ·
                      Assigned to {selected.assignedTo}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <CustomerPill label={channelMeta.fullLabel} />
                      {needsReply(selected, channel) ? (
                        <CustomerPill label="Needs reply" tone="warning" />
                      ) : null}
                      <CustomerPill
                        label={selected.status}
                        tone={
                          selected.status === "At risk"
                            ? "danger"
                            : selected.status === "Active"
                              ? "success"
                              : "warning"
                        }
                      />
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCustomer?.(selected.customerId)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                >
                  Customer details
                </button>
              </div>

              {needsReply(selected, channel) ? (
                <div className="mx-4 mt-4 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 sm:mx-5 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-amber-800">
                      This customer is waiting for your reply.
                    </p>
                    <p className="mt-1 text-sm text-slate-700">
                      Review the latest {channelMeta.fullLabel.toLowerCase()}{" "}
                      conversation and follow up when ready.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenCustomer?.(selected.customerId)}
                    className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                  >
                    Open customer profile
                  </button>
                </div>
              ) : null}

              {channel === "calls" ? (
                <div className="min-h-[280px] px-4 py-4 sm:px-5">
                  {selected.calls.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-500">
                      No call history for this customer.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {selected.calls.map((call) => (
                        <div key={call.id} className="py-3.5 first:pt-0 last:pb-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-semibold text-slate-900">
                              {call.direction === "out"
                                ? "Outgoing call"
                                : "Incoming call"}
                            </p>
                            <CustomerPill
                              label={call.status}
                              tone={
                                call.status === "Completed"
                                  ? "success"
                                  : "warning"
                              }
                            />
                          </div>
                          <p className="mt-1 text-xs text-slate-500">
                            {call.actor} · {call.date} ·{" "}
                            {formatCallDuration(call.durationSec)}
                          </p>
                          <p className="mt-2 text-sm text-slate-700">
                            {call.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex min-h-[280px] flex-col gap-4 px-4 py-4 sm:px-5">
                  {(() => {
                    const messages = channelMessages(
                      selected,
                      channel
                    ) as DistributorMessage[]
                    if (!messages.length) {
                      return (
                        <p className="py-10 text-center text-sm text-slate-500">
                          No conversation history for this customer.
                        </p>
                      )
                    }
                    return messages.map((message, index) => {
                      const day = message.date.split(" · ")[0]
                      const prevDay = messages[index - 1]?.date.split(" · ")[0]
                      const showDay = index === 0 || day !== prevDay
                      const outbound = message.direction === "out"
                      const time = message.date.split(" · ")[1] ?? ""
                      return (
                        <div key={message.id}>
                          {showDay ? (
                            <div className="mb-3 flex justify-center">
                              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-500">
                                {day}
                              </span>
                            </div>
                          ) : null}
                          <div
                            className={`flex max-w-[85%] flex-col ${
                              outbound
                                ? "ml-auto items-end"
                                : "mr-auto items-start"
                            }`}
                          >
                            <p
                              className={`mb-1 text-xs text-slate-500 ${
                                outbound ? "text-right" : ""
                              }`}
                            >
                              {message.actor} ·{" "}
                              {outbound ? "Sent" : "Received"}
                              {time ? ` · ${time}` : ""}
                            </p>
                            <div
                              className={[
                                "rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap",
                                outbound
                                  ? "rounded-br-sm bg-blue-50"
                                  : "rounded-bl-sm bg-slate-100",
                              ].join(" ")}
                            >
                              {message.subject ? (
                                <p className="mb-1.5 font-semibold text-slate-900">
                                  {message.subject}
                                </p>
                              ) : null}
                              {message.body}
                            </div>
                          </div>
                        </div>
                      )
                    })
                  })()}
                </div>
              )}

              <div className="border-t border-slate-100 bg-slate-50/60 px-4 py-3 text-xs text-slate-500 sm:px-5">
                Demo conversation history. Replace with live channel data when
                the API is connected.
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
