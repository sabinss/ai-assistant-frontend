import type { ActivityCompany, Conversation } from "./types"

const AVATAR_COLORS = ["#C8D9F5", "#F5D5C8", "#C8E8F0", "#D4D0F0", "#C8EBD4"]

function getInitials(name: string, phone: string): string {
  const trimmed = name.trim()
  if (trimmed) {
    const parts = trimmed.split(/\s+/).filter(Boolean)
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    }
    return trimmed.slice(0, 2).toUpperCase()
  }
  const digits = phone.replace(/\D/g, "")
  return (digits.slice(-2) || "?").toUpperCase()
}

export function matchesConversationSearch(conversation: Conversation, query: string): boolean {
  const term = query.trim().toLowerCase()
  if (!term) return true

  const digits = term.replace(/\D/g, "")
  const name = conversation.name.toLowerCase()
  const phone = conversation.phone.toLowerCase()
  const phoneDigits = conversation.phone.replace(/\D/g, "")
  const companyId = (conversation.companyId || "").toLowerCase()

  return (
    name.includes(term) ||
    phone.includes(term) ||
    companyId.includes(term) ||
    (digits.length > 0 && phoneDigits.includes(digits))
  )
}

function formatFullDateTime(isoDate: string | null | undefined): string {
  if (!isoDate) return ""
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return isoDate
  return date.toLocaleString([], {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  })
}

function toCount(value: boolean | number | string | null | undefined): number {
  if (typeof value === "number" && Number.isFinite(value)) return value > 0 ? 1 : 0
  if (typeof value === "string") {
    const s = value.trim().toLowerCase()
    if (s === "true" || s === "1" || s === "yes") return 1
    if (s === "false" || s === "0" || s === "no" || s === "") return 0
    const n = Number(s)
    return Number.isFinite(n) && n > 0 ? 1 : 0
  }
  return value ? 1 : 0
}

/**
 * Stable list id for React keys + selection.
 * Prefer company_id, then phone + deal + timestamp; always unique within the page.
 * (Null/duplicate company_id previously made many rows share one id → first rows
 * looked identical and clicks appeared broken.)
 */
function buildConversationListId(
  company: ActivityCompany,
  index: number,
  used: Set<string>
): string {
  const companyId = (company.company_id ?? "").trim()
  const phone = (company.to ?? "").trim()
  const dealId = (company.deal_id ?? "").trim()
  const updated = (company.latest_updated_at ?? "").trim()

  const base =
    [companyId, phone, dealId, updated].filter(Boolean).join("|") ||
    `company-${index}`

  let id = base
  if (used.has(id)) {
    id = `${base}#${index}`
  }
  used.add(id)
  return id
}

export function mapActivityCompaniesToConversations(companies: ActivityCompany[]): Conversation[] {
  // Keep API order — do not re-sort (reordering + weak ids caused duplicate-looking rows).
  const usedIds = new Set<string>()
  const seenCompanyKeys = new Set<string>()
  const mapped: Conversation[] = []

  companies.forEach((company, index) => {
    const phone = company.to || ""
    const companyId = (company.company_id ?? "").trim()
    // Dedupe identical company+phone rows from overlapping pages / API dupes.
    const dedupeKey = `${companyId}|${phone}`
    if (companyId || phone) {
      if (seenCompanyKeys.has(dedupeKey)) return
      seenCompanyKeys.add(dedupeKey)
    }

    const name = company.company_name?.trim() || "Unknown company"
    const needReply = toCount(company.need_reply ?? company.Need_Reply)
    const handedOff = toCount(
      company.handed_off ?? (company as { Handed_Off?: unknown }).Handed_Off
    )

    mapped.push({
      id: buildConversationListId(company, index, usedIds),
      name,
      initials: getInitials(name === "Unknown company" ? "" : name, phone),
      avatarColor: AVATAR_COLORS[index % AVATAR_COLORS.length],
      phone,
      companyId: company.company_id,
      dealId: company.deal_id?.trim() || "",
      dealName: company.dealname?.trim() || "",
      dealStage: company.dealstage?.trim() || "",
      industry: "",
      preview: "",
      timestamp: formatFullDateTime(company.latest_updated_at),
      hasInboundMessage: Boolean(company.has_inbound_message),
      needReply,
      handedOff,
      status: null,
      channel: "texts",
    })
  })

  return mapped
}
