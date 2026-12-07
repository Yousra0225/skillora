import { defineConfig, devices } from "@playwright/test";

// Runs against a local server (`npm run dev` or `npm start`) connected to a seeded demo database.
// Requires E2E_DEMO_PASSWORD (or SEED_DEMO_PASSWORD) — see docs/DEMO.md.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 15_000 },
  use: { baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
