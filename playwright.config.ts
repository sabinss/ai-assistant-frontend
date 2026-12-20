import { existsSync, readFileSync } from "node:fs"
import { defineConfig, devices } from "@playwright/test"

// Test login for the smoke tests, in e2e/.env (gitignored). Real env vars win.
const envFile = "e2e/.env"
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const m = line.match(/^([A-Z_]+)=(.*)$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2]
  }
}

// Smoke test against a deployed site.
// SMOKE_BASE_URL selects the site: https://staging.mycowrkr.cloud or https://mycowrkr.cloud
export default defineConfig({
  testDir: "./e2e",
  timeout: 120_000,
  retries: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.SMOKE_BASE_URL || "https://staging.mycowrkr.cloud",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
})
