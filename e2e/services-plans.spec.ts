import { expect, test, type Page } from "@playwright/test";
import { ACCOUNTS, login } from "./helpers";

const stamp = () => new Date().toISOString().slice(11, 19);

async function publishOffer(page: Page, title: string, skill: string) {
  await page.goto("/dashboard/services/new");
  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Description").fill("Service created by an automated test. This description is longer than fifty characters.");
  await page.getByLabel("Explicit deliverables").fill("A test deliverable shared via a link.");
  await page.getByRole("checkbox", { name: skill }).check();
  await page.getByLabel("Workload (hours)").fill("3");
  await page.getByLabel("Delivery time (days)").fill("5");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
}

async function setPlan(page: Page, name: "Free" | "Premium") {
  await page.goto("/dashboard/subscription");
  const btn = page.getByRole("button", { name: `Activate ${name} (simulation)` });
  if (await btn.count()) {
    await btn.click();
    await expect(page.getByText(new RegExp(`${name} plan activated`))).toBeVisible();
  }
}

test("B — donated service: publish → request → accept → collaboration → deliver → approve", async ({ page }) => {
  const title = `[E2E] Service ${stamp()}`;
  await login(page, ACCOUNTS.pro2); // pro2: communication category
  await setPlan(page, "Premium"); // prevents the Free quota from blocking repeated runs
  await publishOffer(page, title, "Social media");
  await expect(page).toHaveURL(/\/dashboard\/services\?created=1/);
  await page.getByRole("link", { name: title }).click();
  await page.waitForURL(/\/services\/[0-9a-f-]{36}$/);
  const offerUrl = page.url();

  await login(page, ACCOUNTS.asso);
  await page.goto(offerUrl);
  await page.getByLabel("Your need and its context").fill("We need this service for our spring campaign (automated test).");
  await page.getByRole("button", { name: "Request this service" }).click();
  await expect(page.getByRole("status").filter({ hasText: "already have a pending request" })).toBeVisible();

  await login(page, ACCOUNTS.pro2);
  await page.goto("/dashboard/requests");
  const card = page.locator("li").filter({ hasText: title });
  await card.getByRole("button", { name: "Accept and start" }).click();
  await expect(page).toHaveURL(/\/dashboard\/collaborations\//);
  const collabUrl = page.url();
  await expect(page.getByText("Collaboration · donated service")).toBeVisible();
  await page.getByLabel(/Deliverable link/).fill("https://example.org/e2e-service");
  await page.getByRole("button", { name: "Submit deliverable" }).click();
  await expect(page.getByText("Deliverable awaiting approval")).toBeVisible();

  await login(page, ACCOUNTS.asso);
  await page.goto(collabUrl);
  await page.getByRole("button", { name: "Approve the work" }).click();
  await page.getByRole("button", { name: "Confirm" }).click();
  await expect(page.getByText(/Work approved on/)).toBeVisible();
});

test("D — subscription: Free quota reached → simulated Premium unlocks → downgrade keeps data", async ({ page }) => {
  await login(page, ACCOUNTS.pro); // pro: web category
  await setPlan(page, "Free");
  let blocked = false;
  for (let i = 0; i < 4 && !blocked; i++) {
    await publishOffer(page, `[E2E] Quota ${stamp()}-${i}`, "Front-end");
    const quota = page.getByText(/allows 3 active services/);
    await expect(quota.or(page.getByText("Service saved."))).toBeVisible();
    blocked = await quota.isVisible();
  }
  expect(blocked).toBe(true);

  await setPlan(page, "Premium");
  const title = `[E2E] Premium ${stamp()}`;
  await publishOffer(page, title, "Front-end");
  await expect(page).toHaveURL(/\/dashboard\/services\?created=1/);
  await expect(page.getByRole("link", { name: title })).toBeVisible();

  await page.goto("/dashboard/subscription");
  await page.getByRole("button", { name: "Activate Free (simulation)" }).click();
  await expect(page.getByText(/Your data and collaborations are kept/)).toBeVisible();
  await page.goto("/dashboard/services");
  await expect(page.getByRole("link", { name: title })).toBeVisible(); // nothing is deleted
  await expect(page.getByText(/Quota reached/)).toBeVisible();
});
