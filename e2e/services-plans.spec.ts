import { expect, test, type Page } from "@playwright/test";
import { ACCOUNTS, login } from "./helpers";

const stamp = () => new Date().toISOString().slice(11, 19);

async function publishOffer(page: Page, title: string, skill: string) {
  await page.goto("/espace/prestations/nouvelle");
  await page.getByLabel("Titre").fill(title);
  await page.getByLabel("Description").fill("Prestation créée par un test automatisé. Cette description dépasse cinquante caractères.");
  await page.getByLabel("Livrables explicites").fill("Un livrable de test transmis par lien.");
  await page.getByRole("checkbox", { name: skill }).check();
  await page.getByLabel("Charge (heures)").fill("3");
  await page.getByLabel("Délai de livraison (jours)").fill("5");
  await page.getByRole("button", { name: "Publier", exact: true }).click();
}

async function setPlan(page: Page, name: "Free" | "Premium") {
  await page.goto("/espace/abonnement");
  const btn = page.getByRole("button", { name: `Activer ${name} (simulation)` });
  if (await btn.count()) {
    await btn.click();
    await expect(page.getByText(new RegExp(`Plan ${name} activé`))).toBeVisible();
  }
}

test("B — prestation offerte : publication → demande → acceptation → collaboration → livraison → validation", async ({ page }) => {
  const title = `[E2E] Prestation ${stamp()}`;
  await login(page, ACCOUNTS.pro2); // pro2: catégorie communication
  await setPlan(page, "Premium"); // évite que le quota Free bloque des exécutions répétées
  await publishOffer(page, title, "Réseaux sociaux");
  await expect(page).toHaveURL(/\/espace\/prestations\?cree=1/);
  await page.getByRole("link", { name: title }).click();
  await page.waitForURL(/\/prestations\/[0-9a-f-]{36}$/);
  const offerUrl = page.url();

  await login(page, ACCOUNTS.asso);
  await page.goto(offerUrl);
  await page.getByLabel("Votre besoin et son contexte").fill("Nous avons besoin de cette prestation pour notre campagne de printemps (test).");
  await page.getByRole("button", { name: "Demander cette prestation" }).click();
  await expect(page.getByRole("status").filter({ hasText: "déjà une demande en attente" })).toBeVisible();

  await login(page, ACCOUNTS.pro2);
  await page.goto("/espace/demandes");
  const card = page.locator("li").filter({ hasText: title });
  await card.getByRole("button", { name: "Accepter et démarrer" }).click();
  await expect(page).toHaveURL(/\/espace\/collaborations\//);
  const collabUrl = page.url();
  await expect(page.getByText("Collaboration · prestation offerte")).toBeVisible();
  await page.getByLabel(/Lien du livrable/).fill("https://example.org/e2e-service");
  await page.getByRole("button", { name: "Déposer le livrable" }).click();
  await expect(page.getByText("Livrable en attente de validation")).toBeVisible();

  await login(page, ACCOUNTS.asso);
  await page.goto(collabUrl);
  await page.getByRole("button", { name: "Valider la réalisation" }).click();
  await page.getByRole("button", { name: "Confirmer" }).click();
  await expect(page.getByText(/Réalisation validée le/)).toBeVisible();
});

test("D — abonnement : quota Free atteint → Premium simulé débloque → downgrade conserve les données", async ({ page }) => {
  await login(page, ACCOUNTS.pro); // pro: catégorie web
  await setPlan(page, "Free");
  let blocked = false;
  for (let i = 0; i < 4 && !blocked; i++) {
    await publishOffer(page, `[E2E] Quota ${stamp()}-${i}`, "Front-end");
    const quota = page.getByText(/permet 3 prestations actives/);
    await expect(quota.or(page.getByText("Prestation enregistrée."))).toBeVisible();
    blocked = await quota.isVisible();
  }
  expect(blocked).toBe(true);

  await setPlan(page, "Premium");
  const title = `[E2E] Premium ${stamp()}`;
  await publishOffer(page, title, "Front-end");
  await expect(page).toHaveURL(/\/espace\/prestations\?cree=1/);
  await expect(page.getByRole("link", { name: title })).toBeVisible();

  await page.goto("/espace/abonnement");
  await page.getByRole("button", { name: "Activer Free (simulation)" }).click();
  await expect(page.getByText(/Vos données et collaborations sont conservées/)).toBeVisible();
  await page.goto("/espace/prestations");
  await expect(page.getByRole("link", { name: title })).toBeVisible(); // rien n’est effacé
  await expect(page.getByText(/Quota atteint/)).toBeVisible();
});
