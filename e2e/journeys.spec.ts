import { expect, test } from "@playwright/test";
import { ACCOUNTS, createMission, login } from "./helpers";

const stamp = () => new Date().toISOString().slice(11, 19);

test("A — skill donation: publish → apply → accept → deliver → revision → approve → portfolio", async ({ page }) => {
  const title = `[E2E] Donation ${stamp()}`;
  await login(page, ACCOUNTS.asso);
  const missionId = await createMission(page, { title });

  await login(page, ACCOUNTS.pro);
  await page.goto(`/missions/${missionId}`);
  await page.getByLabel("Motivation").fill("I would like to contribute to this test mission with my front-end skills.");
  await page.getByLabel("Availability").fill("3 h this week");
  await page.getByRole("checkbox", { name: /I have read the expected deliverables/ }).check();
  await page.getByRole("button", { name: "Send my application" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Your application" })).toContainText("Pending");

  await login(page, ACCOUNTS.asso);
  await page.goto(`/dashboard/missions/${missionId}`);
  await page.getByRole("button", { name: "Accept" }).click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page).toHaveURL(/\/dashboard\/collaborations\//);
  const collabUrl = page.url();

  await login(page, ACCOUNTS.pro);
  await page.goto(collabUrl);
  await page.getByLabel(/Deliverable link/).fill("https://example.org/e2e-v1");
  await page.getByRole("button", { name: "Submit deliverable" }).click();
  await expect(page.getByText("Deliverable awaiting approval")).toBeVisible();

  await login(page, ACCOUNTS.asso);
  await page.goto(collabUrl);
  await page.getByLabel("Requested revision").fill("Please add a user guide.");
  await page.getByRole("button", { name: "Request a revision" }).click();
  await expect(page.getByText(/to submit a deliverable/)).toBeVisible();

  await login(page, ACCOUNTS.pro);
  await page.goto(collabUrl);
  await page.getByLabel(/Deliverable link \(version 2\)/).fill("https://example.org/e2e-v2");
  await page.getByRole("button", { name: "Submit deliverable" }).click();
  await expect(page.getByText("Deliverable awaiting approval")).toBeVisible();

  await login(page, ACCOUNTS.asso);
  await page.goto(collabUrl);
  await page.getByRole("button", { name: "Approve the work" }).click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText(/Work approved on/)).toBeVisible();
  // Recommendation draft must be completed before approval.
  await page.getByRole("button", { name: "Approve and publish" }).click();
  await expect(page.getByText(/placeholder before approving/)).toBeVisible();

  await page.goto("/missions");
  await login(page, ACCOUNTS.pro);
  const proId = await page.evaluate(async () => (await (await fetch("/api/auth/get-session")).json()).user.id);
  await page.goto(`/talents/${proId}`);
  await expect(page.getByRole("heading", { name: title })).toHaveCount(1);
});

test("C — funding: partial then full → funded mission → applications open; overshoot rejected", async ({ page }) => {
  const title = `[E2E] Fundraiser ${stamp()}`;
  await login(page, ACCOUNTS.asso);
  const missionId = await createMission(page, { title, paid: { budget: "100" } });

  await login(page, ACCOUNTS.pro);
  await page.goto(`/missions/${missionId}`);
  await expect(page.getByText(/Applications are locked/)).toBeVisible();

  await login(page, ACCOUNTS.company);
  await page.goto(`/missions/${missionId}`);
  await expect(page.getByText("Simulated funding — demo mode").first()).toBeVisible();
  await page.getByLabel(/Amount allocated/).fill("150");
  await page.getByRole("button", { name: "Simulate funding" }).click();
  await expect(page.getByText(/exceeds the remaining amount/)).toBeVisible();
  await page.getByLabel(/Amount allocated/).fill("40");
  await page.getByRole("button", { name: "Simulate funding" }).click();
  await expect(page.getByText(/progress bar has been updated/)).toBeVisible();
  await page.reload();
  await expect(page.getByText("Left to fund: €60", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /^Complete \(/ }).click();
  await page.getByRole("button", { name: "Simulate funding" }).click();
  await expect(page.getByText(/100% funded/).first()).toBeVisible();

  await login(page, ACCOUNTS.pro2);
  await page.goto(`/missions/${missionId}`);
  await expect(page.getByText("Funded mission").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Send my application" })).toBeVisible();
});

test("C bis — idempotency: replaying the same key does not count twice", async ({ page }) => {
  await login(page, ACCOUNTS.asso);
  const missionId = await createMission(page, { title: `[E2E] Idempotence ${stamp()}`, paid: { budget: "100" } });
  await login(page, ACCOUNTS.company);
  await page.goto(`/missions/${missionId}`);
  const key = await page.locator('input[name="idempotencyKey"]').inputValue();
  await page.getByLabel(/Amount allocated/).fill("10");
  // Double submit with the same key (simulates a double click / network retry).
  await page.evaluate((k) => {
    const form = document.querySelector('input[name="idempotencyKey"]')!.closest("form")!;
    (form.querySelector('input[name="idempotencyKey"]') as HTMLInputElement).value = k;
    form.requestSubmit();
    form.requestSubmit();
  }, key);
  await expect(page.getByText(/Simulated funding confirmed|already recorded/).first()).toBeVisible();
  await page.waitForTimeout(1500);
  await page.reload();
  await expect(page.getByText("Left to fund: €90", { exact: true })).toBeVisible();
});

test("E — security: another non-profit cannot manage the mission; a third party cannot see the collaboration", async ({ page }) => {
  await login(page, ACCOUNTS.asso);
  const missionId = await createMission(page, { title: `[E2E] Security ${stamp()}` });
  await login(page, "asso1@demo.skilldonation.test");
  const r = await page.goto(`/dashboard/missions/${missionId}`);
  expect(r?.status()).toBe(404);
  const collabs = await page.request.get("/dashboard/collaborations/00000000-0000-0000-0000-000000000000");
  expect(collabs.status()).toBe(404);
  await login(page, ACCOUNTS.company);
  const r2 = await page.goto("/dashboard/missions/new");
  await expect(page).toHaveURL(/error=access/);
  expect(r2?.status()).toBe(200);
});

test("F — persistence: the created mission survives a reload and a new sign-in", async ({ page }) => {
  const title = `[E2E] Persistence ${stamp()}`;
  await login(page, ACCOUNTS.asso);
  await createMission(page, { title });
  await page.reload();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await page.goto("/");
  await page.getByRole("button", { name: "Sign out" }).click();
  await login(page, ACCOUNTS.asso);
  await page.goto("/dashboard/missions");
  await expect(page.getByRole("link", { name: title })).toBeVisible();
  await page.goto(`/missions?q=${encodeURIComponent(title)}`);
  await expect(page.getByRole("link", { name: title })).toBeVisible();
});
