import type { DistributorContact } from "../types"
import CustomerPill from "./CustomerPill"

type CustomerDetailContactsTabProps = {
  companyName: string
  contacts: DistributorContact[]
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase()
}

export default function CustomerDetailContactsTab({
  companyName,
  contacts,
}: CustomerDetailContactsTabProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-4 sm:px-5">
        <h2 className="text-base font-semibold text-slate-900">
          Contacts ({contacts.length})
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Contact information for {companyName}. All contact records are demo
          data.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-100 text-slate-500">
              <th className="px-4 py-3 font-semibold sm:px-5">Contact name</th>
              <th className="px-4 py-3 font-semibold">Job title / role</th>
              <th className="px-4 py-3 font-semibold">Email address</th>
              <th className="px-4 py-3 font-semibold">Phone number</th>
              <th className="px-4 py-3 font-semibold">Contact type</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((contact) => (
              <tr
                key={contact.id}
                className="border-b border-slate-100 last:border-b-0"
              >
                <td className="px-4 py-3.5 sm:px-5">
                  <div className="flex items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                      {initials(contact.name)}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {contact.name}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-slate-700">{contact.role}</td>
                <td className="px-4 py-3.5 break-all text-slate-700">
                  {contact.email}
                </td>
                <td className="px-4 py-3.5 whitespace-nowrap text-slate-700">
                  {contact.phone}
                </td>
                <td className="px-4 py-3.5">
                  <CustomerPill
                    label={
                      contact.primary ? "Primary contact" : "Additional contact"
                    }
                    tone={contact.primary ? "success" : "default"}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
