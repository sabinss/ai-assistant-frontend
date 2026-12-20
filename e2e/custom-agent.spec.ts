import { expect, test, type Page } from "@playwright/test"

// Custom agent test: a test agent with 2 read-only tasks. Each task runs as a sub-agent.
// The test creates the agent once (through the same API the Agent Config page uses) and reuses it.
const email = process.env.SMOKE_EMAIL
const password = process.env.SMOKE_PASSWORD
const AGENT_NAME = "ZZ Playwright Subagent Test"

const TEST_AGENT = {
  name: AGENT_NAME,
  objective: "Automated test agent for task sub-agents. Read-only. Do not delete.",
  greeting: "Hi, I am the sub-agent test agent.",
  routing_instruction: "NA",
  routing_examples: "NA",
  primary_instruction:
    "You are an account assistant for the customer success team. Use the task tools to get facts. Answer in a short list.",
  tools_used: "query_database,search_documents",
  non_Interactive: false,
  batch_process_enabled: false,
  active: true,
  tasks: [
    {
      name: "Company Lookup",
      tools: "query_database",
      instruction:
        "You look up companies in the customer database with query_database. Return each company's name, domain, ARR, stage and CSM if available.",
    },
    {
      name: "Knowledge Search",
      tools: "search_documents",
      instruction:
        "You search the uploaded documents with search_documents. Return a short answer and the names of the documents you used. If nothing is found, say so.",
    },
  ],
}

test.skip(!email || !password, "Set SMOKE_EMAIL and SMOKE_PASSWORD (or e2e/.env) to run this test")

async function login(page: Page): Promise<{ apiBase: string; auth: string }> {
  const authPromise = page.waitForRequest((r) => r.url().includes("/organization/agent/instruction"), {
    timeout: 60_000,
  })
  await page.goto("/auth/signin")
  await page.getByPlaceholder("Email Address").fill(email!)
  await page.getByPlaceholder("Password").fill(password!)
  await page.getByRole("button", { name: "Login", exact: true }).click()
  await page.waitForURL(/\/mainapp\//, { timeout: 30_000 })
  await page.goto("/mainapp/chat")
  const req = await authPromise
  const auth = (await req.allHeaders())["authorization"]
  const apiBase = req.url().split("/organization/agent/instruction")[0]
  return { apiBase, auth }
}

async function ensureTestAgent(page: Page, apiBase: string, auth: string) {
  const list = await page.request.get(`${apiBase}/organization/agent/instruction`, {
    headers: { Authorization: auth },
  })
  expect(list.ok()).toBeTruthy()
  const agents: any[] = (await list.json()).data || []
  const existing = agents.find((a) => a.name === AGENT_NAME)
  const sameConfig = (a: any) =>
    a.active === true &&
    a.tools_used === TEST_AGENT.tools_used &&
    a.primary_instruction === TEST_AGENT.primary_instruction &&
    JSON.stringify((a.tasks || []).map((t: any) => [t.name, t.tools, t.instruction])) ===
      JSON.stringify(TEST_AGENT.tasks.map((t) => [t.name, t.tools, t.instruction]))
  if (existing && sameConfig(existing)) return false
  if (existing) {
    // Keep the stored config the same as TEST_AGENT (and active, so the chat shows it).
    const updated = await page.request.put(`${apiBase}/organization/agent`, {
      headers: { Authorization: auth },
      data: { ...TEST_AGENT, _id: existing._id },
    })
    expect(updated.ok(), await updated.text()).toBeTruthy()
    return true
  }
  const created = await page.request.post(`${apiBase}/organization/agent`, {
    headers: { Authorization: auth },
    data: TEST_AGENT,
  })
  expect(created.ok(), await created.text()).toBeTruthy()
  return true
}

async function selectAgent(page: Page, name: string) {
  const chip = page.getByRole("button", { name, exact: true })
  if (await chip.count()) {
    await chip.first().click()
    return
  }
  // Agents after the first 5 are in the "+N" menu.
  await page.getByRole("button", { name: /^\+\d+$/ }).click()
  await page.getByText(name, { exact: true }).first().click()
}

async function ask(page: Page, query: string) {
  const input = page.locator("textarea")
  const botMessages = page.locator("div.group.relative.w-full.pb-4")
  const before = await botMessages.count()
  const started = Date.now()

  await input.fill(query)
  await input.press("Enter")

  // The input shows "....." while the agent works; wait for it to come back.
  await expect(botMessages).toHaveCount(before + 1, { timeout: 150_000 })
  await expect(input).toHaveAttribute("placeholder", "Type your message here...", { timeout: 150_000 })
  const answer = (await botMessages.last().innerText()).trim()
  const seconds = (Date.now() - started) / 1000
  return { answer, seconds }
}

test("custom agent runs one task, then two tasks in parallel", async ({ page }) => {
  test.setTimeout(360_000)
  const { apiBase, auth } = await login(page)
  const created = await ensureTestAgent(page, apiBase, auth)
  if (created) await page.reload()

  const input = page.locator("textarea")
  await expect(input).toHaveAttribute("placeholder", "Type your message here...", { timeout: 30_000 })
  await selectAgent(page, AGENT_NAME)
  // The chat shows the agent greeting when the agent is selected.
  await expect(page.getByText(TEST_AGENT.greeting)).toBeVisible({ timeout: 30_000 })

  // 1. One task.
  const one = await ask(page, "List 3 companies from the database with their ARR and stage.")
  console.log(`ONE-TASK (${one.seconds.toFixed(1)}s) answer:\n${one.answer.slice(0, 600)}`)
  expect(one.answer.length).toBeGreaterThan(30)
  expect(one.answer).not.toMatch(/something went wrong|internal server error|an error occurred|try again later/i)
  // The database task must succeed (the companies table has name, ARR and stage).
  expect(one.answer).not.toMatch(/couldn.t|could not|unable to|technical issue|failed/i)

  // 2. Two independent tasks in one message.
  const two = await ask(
    page,
    "Two things: list 2 companies from the database with their CSM, and search our documents for anything about onboarding."
  )
  console.log(`TWO-TASK (${two.seconds.toFixed(1)}s) answer:\n${two.answer.slice(0, 900)}`)
  expect(two.answer.length).toBeGreaterThan(50)
  expect(two.answer).not.toMatch(/something went wrong|internal server error/i)
  // Both tasks must be in the answer. The database part must have company data (staging test org data).
  // The document part can report an error: the staging RAG server has a bad OpenAI key (since 2026-11).
  expect(two.answer).toMatch(/Hyatt|HubSpot|Intercontinental|Marriott/)
  expect(two.answer).toMatch(/onboarding/i)

  // The answer must not be shown twice (the old supervisor sometimes streamed the child text and then a copy).
  const firstLine = two.answer.split("\n").find((l) => l.trim().length > 25)
  if (firstLine) expect(two.answer.split(firstLine).length - 1).toBe(1)
})
