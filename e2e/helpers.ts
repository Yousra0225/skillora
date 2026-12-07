import { expect, type Page } from "@playwright/test";

// Same value as SEED_DEMO_PASSWORD used when seeding the database (never hard-coded).
export const PASSWORD = process.env.E2E_DEMO_PASSWORD ?? process.env.SEED_DEMO_PASSWORD ?? "";
if (!PASSWORD) throw new Error("Set E2E_DEMO_PASSWORD (or SEED_DEMO_PASSWORD) to the demo accounts' password");
export const ACCOUNTS = {
  asso: "asso@demo.skilldonation.test",
  pro: "pro@demo.skilldonation.test",
  pro2: "pro2@demo.skilldonation.test",
  company: "entreprise@demo.skilldonation.test",
  companyConnect: "entreprise1@demo.skilldonation.test",
};

export async function login(page: Page, email: string) {
  await page.context().clearCookies();
  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
}

export async function createMission(page: Page, opts: { title: string; paid?: { budget: string } }) {
  await page.goto("/dashboard/missions/new");
  if (opts.paid) {
    await page.getByRole("radio", { name: /Paid mission to fund/ }).check();
    await page.getByLabel("Budget (€)").fill(opts.paid.budget);
    const d = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    await page.getByLabel("Funding deadline").fill(d);
  }
  await page.getByLabel("Title").fill(opts.title);
  await page.getByLabel("Summary").fill("Mission created by an automated end-to-end test.");
  await page.getByLabel("Context").fill("Automated test context: this text is longer than fifty characters to pass validation.");
  await page.getByLabel("Expected deliverables").fill("A test deliverable shared via a link.");
  await page.getByLabel("Professional category").selectOption("web");
  await page.getByRole("checkbox", { name: "Front-end" }).check();
  await page.getByLabel("Cause").selectOption("education");
  await page.getByLabel("Desired level").selectOption("junior");
  await page.getByLabel("Estimated workload (hours)").fill("4");
  await page.getByLabel("Duration (weeks)").fill("1");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/missions\/[0-9a-f-]{36}/);
  return page.url().match(/missions\/([0-9a-f-]{36})/)![1];
}
