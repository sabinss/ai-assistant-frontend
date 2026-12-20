import { expect, test } from "@playwright/test"

// Post-deploy smoke test: log in, ask the agent one read-only question, check that it answers.
// Set SMOKE_EMAIL and SMOKE_PASSWORD to a test account for the site in SMOKE_BASE_URL.
const email = process.env.SMOKE_EMAIL
const password = process.env.SMOKE_PASSWORD
const query = process.env.SMOKE_QUERY || "show me list of 5 companies"

test.skip(!email || !password, "Set SMOKE_EMAIL and SMOKE_PASSWORD to run the smoke test")

test("chat answers a simple company query", async ({ page }) => {
  await page.goto("/auth/signin")
  await page.getByPlaceholder("Email Address").fill(email!)
  await page.getByPlaceholder("Password").fill(password!)
  await page.getByRole("button", { name: "Login", exact: true }).click()
  await page.waitForURL(/\/mainapp\//, { timeout: 30_000 })

  await page.goto("/mainapp/chat")
  const input = page.locator("textarea")
  await expect(input).toHaveAttribute("placeholder", "Type your message here...", { timeout: 30_000 })

  // Start a clean session so old history cannot make the test pass.
  await page.getByText("New Session").click()
  const botMessages = page.locator("div.group.relative.w-full.pb-4")
  const before = await botMessages.count()

  await input.fill(query)
  await input.press("Enter")

  // The input shows "....." while the agent works; wait for it to come back.
  await expect(botMessages).toHaveCount(before + 1, { timeout: 90_000 })
  await expect(input).toHaveAttribute("placeholder", "Type your message here...", { timeout: 90_000 })

  const answer = (await botMessages.last().innerText()).trim()
  console.log(`Agent answer (${answer.length} chars):\n${answer.slice(0, 500)}`)
  expect(answer.length).toBeGreaterThan(50)
  expect(answer).not.toMatch(/something went wrong|internal server error|an error occurred|try again later/i)
})
