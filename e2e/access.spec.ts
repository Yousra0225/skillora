import { expect, test } from "@playwright/test";
import { ACCOUNTS, login } from "./helpers";

test("G — accès : catalogues présentés hors connexion, annuaire talents réservé aux plans Connect/Impact", async ({ page }) => {
  for (const path of ["/missions", "/prestations", "/associations", "/talents"]) {
    await page.goto(path);
    await expect(page.getByText("Contenu accessible après inscription")).toBeVisible();
  }
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Tarifs" })).toBeVisible();
  await expect(page.locator('a[href^="/missions/"]')).toHaveCount(0);

  await login(page, ACCOUNTS.company); // Discover
  await page.goto("/talents");
  await expect(page.getByText("réservé aux entreprises abonnées Connect ou Impact")).toBeVisible();
  await page.getByRole("button", { name: "Déconnexion" }).click();

  await login(page, ACCOUNTS.companyConnect);
  await page.goto("/talents");
  await expect(page.getByText("Annuaire · plan Connect")).toBeVisible();
  await expect(page.locator('a[href^="/talents/"]').first()).toBeVisible();
});
