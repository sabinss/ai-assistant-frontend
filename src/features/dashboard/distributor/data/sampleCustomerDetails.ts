import type {
  DistributorCallRecord,
  DistributorContact,
  DistributorCustomerDetail,
  DistributorMessage,
} from "../types"
import { sampleCustomerWorkspaceData } from "./sampleCustomerWorkspace"

type ProfileSeed = {
  contact: string
  role: string
  since: string
  emailSubject: string
  emailOut: string
  emailReply: string
  callNote: string
  waOut: string
  waReply: string
  attentionLabel: string
  additionalContact: { name: string; role: string }
}

/**
 * Demo profile seeds aligned with the Distributor HTML prototype.
 * Synthetic only — not real CRM contacts or PHI.
 */
const PROFILE_SEEDS: Record<string, ProfileSeed> = {
  cust_premier: {
    contact: "Marcus Reed",
    role: "Owner",
    since: "2021-04-12",
    emailSubject: "Checking in on upcoming flooring projects",
    emailOut:
      "We have not seen an order recently. Are there any upcoming flooring projects where we can support you?",
    emailReply: "",
    callNote:
      "Left a voicemail requesting a project review; no response yet.",
    waOut: "Hi Marcus, we can help with stock or project pricing whenever you are ready.",
    waReply: "",
    attentionLabel: "Awaiting customer response",
    additionalContact: { name: "Laura Mitchell", role: "Purchasing Manager" },
  },
  cust_arizona: {
    contact: "Sofia Martinez",
    role: "Purchasing Manager",
    since: "2022-06-08",
    emailSubject: "Porcelain tile quotation – 2,000 sq. ft.",
    emailOut: "Hi Sofia, are you planning any porcelain tile projects this month?",
    emailReply:
      "Could you please send pricing and availability for 2,000 sq. ft. of porcelain tiles?",
    callNote:
      "Discussed porcelain tile needs and compatible installation accessories. Pricing to follow.",
    waOut:
      "Hi Sofia, we can include compatible installation accessories with your quotation.",
    waReply: "Please send the porcelain pricing first, then the accessory options.",
    attentionLabel: "Reply required",
    additionalContact: { name: "Noah Bennett", role: "Operations Manager" },
  },
  cust_elite: {
    contact: "Daniel Brooks",
    role: "Design Director",
    since: "2023-02-15",
    emailSubject: "Premium natural stone collection",
    emailOut:
      "Hi Daniel, would you like to see our premium natural stone collection for upcoming projects?",
    emailReply: "Yes, please share the options and lead times.",
    callNote:
      "Discussed premium stone finishes for a residential project; options requested.",
    waOut: "We can share samples of our premium natural stone range.",
    waReply: "Please include photos of the finishes.",
    attentionLabel: "Product recommendation required",
    additionalContact: { name: "Maya Chen", role: "Purchasing Coordinator" },
  },
  cust_modern: {
    contact: "Rachel Kim",
    role: "Project Manager",
    since: "2021-09-20",
    emailSubject: "New tile collection samples",
    emailOut:
      "Hi Rachel, we have a new tile collection that may suit your upcoming projects.",
    emailReply: "Could you send a sample of the new collection?",
    callNote: "Customer requested samples before deciding on the next project.",
    waOut: "Hi Rachel, we can coordinate a sample delivery.",
    waReply: "Thanks, please let me know when it can be sent.",
    attentionLabel: "Sample dispatch required",
    additionalContact: { name: "Liam Parker", role: "Site Supervisor" },
  },
  cust_sunrise: {
    contact: "Owen Patel",
    role: "Operations Manager",
    since: "2023-05-10",
    emailSubject: "Travertine pavers – reorder",
    emailOut:
      "Hi Owen, your usual reorder date is approaching. Would you like us to check availability?",
    emailReply: "Do you have the travertine pavers available for delivery next week?",
    callNote: "Discussed delivery schedule; stock availability needs confirmation.",
    waOut: "Hi Owen, we are checking the travertine stock for next week.",
    waReply: "Please confirm the delivery date once stock is checked.",
    attentionLabel: "Reply required",
    additionalContact: { name: "Emma Wilson", role: "Purchasing Coordinator" },
  },
  cust_pacific: {
    contact: "Isabel Torres",
    role: "Purchasing Manager",
    since: "2020-11-03",
    emailSubject: "Order discount request",
    emailOut: "Hi Isabel, we are reviewing your requested order discount.",
    emailReply: "Can you confirm whether the requested discount can be approved?",
    callNote:
      "Customer asked for a discount above the standard limit; escalated to sales manager.",
    waOut: "Your discount request is with our sales manager for approval.",
    waReply: "Please let me know once approved so we can finalize the order.",
    attentionLabel: "Manager approval required",
    additionalContact: { name: "Lucas Rivera", role: "Accounts Manager" },
  },
  cust_urban: {
    contact: "Ethan Clark",
    role: "Accounts Manager",
    since: "2024-01-17",
    emailSubject: "Outstanding invoice reminder",
    emailOut: "Hi Ethan, we are following up on the outstanding $6,800 invoice.",
    emailReply: "",
    callNote: "Payment follow-up call; customer not reached.",
    waOut:
      "Please let us know when we can expect settlement of the outstanding invoice.",
    waReply: "",
    attentionLabel: "Payment follow-up required",
    additionalContact: { name: "Grace Lee", role: "Project Manager" },
  },
  cust_summit: {
    contact: "Ava Johnson",
    role: "Owner",
    since: "2022-08-22",
    emailSubject: "Following up on your flooring quotation",
    emailOut:
      "Hi Ava, just checking whether you still need the flooring products from our previous quotation.",
    emailReply: "",
    callNote: "Reactivation outreach attempted; no answer.",
    waOut: "We would be happy to help with your upcoming flooring requirements.",
    waReply: "",
    attentionLabel: "Reactivation outreach required",
    additionalContact: { name: "Oliver Scott", role: "Purchasing Manager" },
  },
}

function slugDomain(companyName: string): string {
  return (
    companyName.toLowerCase().replace(/[^a-z0-9]+/g, "") + ".example"
  )
}

function buildContacts(
  customerId: string,
  seed: ProfileSeed,
  companyName: string
): DistributorContact[] {
  const domain = slugDomain(companyName)
  const email =
    seed.contact.toLowerCase().replace(/\s+/g, ".") + "@" + domain
  const index = Object.keys(PROFILE_SEEDS).indexOf(customerId)
  const phone = `+1 (202) 555-${String(100 + Math.max(index, 0)).padStart(4, "0")}`
  const additionalEmail =
    seed.additionalContact.name.toLowerCase().replace(/\s+/g, ".") +
    "@" +
    domain

  return [
    {
      id: `${customerId}_contact_primary`,
      name: seed.contact,
      role: seed.role,
      email,
      phone,
      primary: true,
    },
    {
      id: `${customerId}_contact_secondary`,
      name: seed.additionalContact.name,
      role: seed.additionalContact.role,
      email: additionalEmail,
      phone: `+1 (202) 555-${String(200 + Math.max(index, 0)).padStart(4, "0")}`,
      primary: false,
    },
  ]
}

function msg(
  id: string,
  direction: DistributorMessage["direction"],
  body: string,
  date: string,
  actor: string,
  subject?: string
): DistributorMessage {
  return { id, direction, body, date, actor, subject }
}

function buildMessages(
  customerId: string,
  seed: ProfileSeed,
  firstName: string,
  index: number
): DistributorCustomerDetail["messages"] {
  const texts: DistributorMessage[] = [
    msg(
      `${customerId}_text_1`,
      "out",
      index === 4
        ? "Hi Owen, are you ready to reorder travertine pavers?"
        : `Hi ${firstName}, checking in from QDI Surfaces. ${
            index === 0
              ? "Do you have any upcoming projects?"
              : index === 3
                ? "Would you like a sample of our new tile collection?"
                : "Let us know if you need product or order support."
          }`,
      "Dec 1, 2026 · 9:30 AM",
      "AI agent"
    ),
  ]

  if (index === 4 && seed.emailReply) {
    texts.push(
      msg(
        `${customerId}_text_2`,
        "in",
        seed.emailReply,
        "Dec 3, 2026 · 8:50 AM",
        seed.contact
      )
    )
  }
  if (index === 3) {
    texts.push(
      msg(
        `${customerId}_text_2`,
        "in",
        "Yes, please send a sample.",
        "Dec 2, 2026 · 11:15 AM",
        seed.contact
      )
    )
  }

  const emails: DistributorMessage[] = [
    msg(
      `${customerId}_email_1`,
      "out",
      seed.emailOut,
      "Dec 1, 2026 · 10:15 AM",
      "AI agent",
      seed.emailSubject
    ),
  ]
  if (seed.emailReply) {
    emails.push(
      msg(
        `${customerId}_email_2`,
        "in",
        seed.emailReply,
        "Dec 3, 2026 · 9:10 AM",
        seed.contact,
        `Re: ${seed.emailSubject}`
      )
    )
  }

  const whatsapp: DistributorMessage[] = [
    msg(
      `${customerId}_wa_1`,
      "out",
      seed.waOut,
      "Dec 2, 2026 · 9:45 AM",
      "AI agent"
    ),
  ]
  if (seed.waReply) {
    whatsapp.push(
      msg(
        `${customerId}_wa_2`,
        "in",
        seed.waReply,
        "Dec 3, 2026 · 10:20 AM",
        seed.contact
      )
    )
  }

  const callDurations = [0, 245, 190, 163, 212, 305, 0, 0]
  const noAnswerIndexes = new Set([0, 6, 7])
  const calls: DistributorCallRecord[] = [
    {
      id: `${customerId}_call_1`,
      direction: "out",
      body: seed.callNote,
      date: "Dec 2, 2026 · 2:10 PM",
      actor: index === 0 || index === 3 ? "Sales rep" : "AI agent",
      durationSec: callDurations[index] ?? 0,
      status: noAnswerIndexes.has(index) ? "No answer" : "Completed",
    },
  ]

  return { texts, emails, whatsapp, calls }
}

function buildDetail(
  customerId: string,
  index: number
): DistributorCustomerDetail | null {
  const customer = sampleCustomerWorkspaceData.customers.find(
    (c) => c.id === customerId
  )
  const seed = PROFILE_SEEDS[customerId]
  if (!customer || !seed) return null

  const contacts = buildContacts(customerId, seed, customer.companyName)
  const firstName = seed.contact.split(" ")[0] ?? seed.contact
  const primary = contacts[0]

  return {
    customer,
    customerSince: seed.since,
    contactRole: seed.role,
    email: primary?.email ?? "",
    phone: primary?.phone ?? "",
    attentionLabel: seed.attentionLabel,
    contacts,
    actions: sampleCustomerWorkspaceData.actions.filter(
      (a) => a.customerId === customerId
    ),
    messages: buildMessages(customerId, seed, firstName, index),
  }
}

/** Prebuilt detail map for the mock API. */
export const sampleCustomerDetailsById: Record<
  string,
  DistributorCustomerDetail
> = Object.fromEntries(
  sampleCustomerWorkspaceData.customers
    .map((c, index) => {
      const detail = buildDetail(c.id, index)
      return detail ? ([c.id, detail] as const) : null
    })
    .filter((entry): entry is readonly [string, DistributorCustomerDetail] =>
      Boolean(entry)
    )
)
