import type {
  DistributorCallRecord,
  DistributorMessage,
} from "../types"
import CustomerPill from "./CustomerPill"

type Channel = "texts" | "emails" | "whatsapp" | "calls"

type CustomerDetailConversationTabProps = {
  channel: Channel
  contactName: string
  companyName: string
  messages: DistributorMessage[]
  calls: DistributorCallRecord[]
}

const CHANNEL_TITLE: Record<Channel, string> = {
  texts: "Text messages",
  emails: "Email history",
  whatsapp: "WhatsApp messages",
  calls: "Call history",
}

function formatCallDuration(sec: number): string {
  return `${Math.floor(sec / 60)}m ${sec % 60}s`
}

export default function CustomerDetailConversationTab({
  channel,
  contactName,
  companyName,
  messages,
  calls,
}: CustomerDetailConversationTabProps) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-4 sm:px-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            {CHANNEL_TITLE[channel]}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Conversation with {contactName} · {companyName}
          </p>
        </div>
        <span className="shrink-0 text-sm text-slate-500">
          {channel === "calls" ? calls.length : messages.length} records
        </span>
      </div>

      {channel === "calls" ? (
        <div className="px-4 py-4 sm:px-5">
          {calls.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No call records.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {calls.map((call) => (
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
                        call.status === "Completed" ? "success" : "warning"
                      }
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {call.actor} · {call.date} ·{" "}
                    {formatCallDuration(call.durationSec)}
                  </p>
                  <p className="mt-2 text-sm text-slate-700">{call.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : messages.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-slate-500">
          No messages yet.
        </p>
      ) : (
        <div className="flex flex-col gap-4 px-4 py-4 sm:px-5">
          {messages.map((message, index) => {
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
                    outbound ? "ml-auto items-end" : "mr-auto items-start"
                  }`}
                >
                  <p
                    className={`mb-1 text-xs text-slate-500 ${
                      outbound ? "text-right" : ""
                    }`}
                  >
                    {message.actor} · {outbound ? "Sent" : "Received"}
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
          })}
        </div>
      )}

      <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500 sm:px-5">
        Demo conversation history. Replace with live channel data when the API
        is connected.
      </div>
    </section>
  )
}
