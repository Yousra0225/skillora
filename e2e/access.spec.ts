import { expect, test } from "@playwright/test";
import { ACCOUNTS, login } from "./helpers";

test("G — access: catalogues are presented when signed out, talent directory reserved for Connect/Impact plans", async ({ page }) => {
  for (const path of ["/missions", "/services", "/associations", "/talents"]) {
    await page.goto(path);
    await expect(page.getByText("Available after signing up")).toBeVisible();
  }
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Pricing" })).toBeVisible();
  await expect(page.locator('a[href^="/missions/"]')).toHaveCount(0);

  await login(page, ACCOUNTS.company); // Discover
  await page.goto("/talents");
  await expect(page.getByText("Reserved for companies on the Connect or Impact plan")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();

  await login(page, ACCOUNTS.companyConnect);
  await page.goto("/talents");
  await expect(page.getByText("Directory · Connect plan")).toBeVisible();
  await expect(page.locator('a[href^="/talents/"]').first()).toBeVisible();
});
