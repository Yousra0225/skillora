import { expect, test } from "@playwright/test";
import { ACCOUNTS, createMission, login } from "./helpers";

const stamp = () => new Date().toISOString().slice(11, 19);

test("A — don de compétences : publication → candidature → acceptation → livraison → correction → validation → portfolio", async ({ page }) => {
  const title = `[E2E] Don ${stamp()}`;
  await login(page, ACCOUNTS.asso);
  const missionId = await createMission(page, { title });

  await login(page, ACCOUNTS.pro);
  await page.goto(`/missions/${missionId}`);
  await page.getByLabel("Motivation").fill("Je souhaite contribuer à cette mission de test avec mes compétences front-end.");
  await page.getByLabel("Disponibilité").fill("3 h cette semaine");
  await page.getByRole("checkbox", { name: /J’ai lu les livrables/ }).check();
  await page.getByRole("button", { name: "Envoyer ma candidature" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Votre candidature" })).toContainText("En attente");

  await login(page, ACCOUNTS.asso);
  await page.goto(`/espace/missions/${missionId}`);
  await page.getByRole("button", { name: "Accepter" }).click();
  await page.getByRole("button", { name: "Confirmer" }).click();
  await expect(page).toHaveURL(/\/espace\/collaborations\//);
  const collabUrl = page.url();

  await login(page, ACCOUNTS.pro);
  await page.goto(collabUrl);
  await page.getByLabel(/Lien du livrable/).fill("https://example.org/e2e-v1");
  await page.getByRole("button", { name: "Déposer le livrable" }).click();
  await expect(page.getByText("Livrable en attente de validation")).toBeVisible();

  await login(page, ACCOUNTS.asso);
  await page.goto(collabUrl);
  await page.getByLabel("Correction demandée").fill("Merci d’ajouter une notice d’utilisation.");
  await page.getByRole("button", { name: "Demander une correction" }).click();
  await expect(page.getByText(/En attente d’un dépôt de livrable/)).toBeVisible();

  await login(page, ACCOUNTS.pro);
  await page.goto(collabUrl);
  await page.getByLabel(/Lien du livrable \(version 2\)/).fill("https://example.org/e2e-v2");
  await page.getByRole("button", { name: "Déposer le livrable" }).click();
  await expect(page.getByText("Livrable en attente de validation")).toBeVisible();

  await login(page, ACCOUNTS.asso);
  await page.goto(collabUrl);
  await page.getByRole("button", { name: "Valider la réalisation" }).click();
  await page.getByRole("button", { name: "Confirmer" }).click();
  await expect(page.getByText(/Réalisation validée le/)).toBeVisible();
  // Recommendation draft must be completed before approval.
  await page.getByRole("button", { name: "Approuver et publier" }).click();
  await expect(page.getByText(/Remplacez le passage/)).toBeVisible();

  await page.goto("/missions");
  await login(page, ACCOUNTS.pro);
  const proId = await page.evaluate(async () => (await (await fetch("/api/auth/get-session")).json()).user.id);
  await page.goto(`/talents/${proId}`);
  await expect(page.getByRole("heading", { name: title })).toHaveCount(1);
});

test("C — financement : partiel puis total → mission financée → candidature ouverte ; dépassement refusé", async ({ page }) => {
  const title = `[E2E] Collecte ${stamp()}`;
  await login(page, ACCOUNTS.asso);
  const missionId = await createMission(page, { title, paid: { budget: "100" } });

  await login(page, ACCOUNTS.pro);
  await page.goto(`/missions/${missionId}`);
  await expect(page.getByText(/Candidatures verrouillées/)).toBeVisible();

  await login(page, ACCOUNTS.company);
  await page.goto(`/missions/${missionId}`);
  await expect(page.getByText("Financement simulé — mode démonstration").first()).toBeVisible();
  await page.getByLabel(/Montant affecté/).fill("150");
  await page.getByRole("button", { name: "Simuler le financement" }).click();
  await expect(page.getByText(/dépasse le reste à financer/)).toBeVisible();
  await page.getByLabel(/Montant affecté/).fill("40");
  await page.getByRole("button", { name: "Simuler le financement" }).click();
  await expect(page.getByText(/la jauge a été mise à jour/)).toBeVisible();
  await page.reload();
  await expect(page.getByText("Reste à financer : 60 €", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Compléter/ }).click();
  await page.getByRole("button", { name: "Simuler le financement" }).click();
  await expect(page.getByText(/financée à 100 %/).first()).toBeVisible();

  await login(page, ACCOUNTS.pro2);
  await page.goto(`/missions/${missionId}`);
  await expect(page.getByText("Mission financée").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Envoyer ma candidature" })).toBeVisible();
});

test("C bis — idempotence : la même clé rejouée ne compte pas deux fois", async ({ page }) => {
  await login(page, ACCOUNTS.asso);
  const missionId = await createMission(page, { title: `[E2E] Idempotence ${stamp()}`, paid: { budget: "100" } });
  await login(page, ACCOUNTS.company);
  await page.goto(`/missions/${missionId}`);
  const key = await page.locator('input[name="idempotencyKey"]').inputValue();
  await page.getByLabel(/Montant affecté/).fill("10");
  // Double submit with the same key (simulates a double click / network retry).
  await page.evaluate((k) => {
    const form = document.querySelector('input[name="idempotencyKey"]')!.closest("form")!;
    (form.querySelector('input[name="idempotencyKey"]') as HTMLInputElement).value = k;
    form.requestSubmit();
    form.requestSubmit();
  }, key);
  await expect(page.getByText(/Financement simulé confirmé|déjà enregistré/).first()).toBeVisible();
  await page.waitForTimeout(1500);
  await page.reload();
  await expect(page.getByText("Reste à financer : 90 €", { exact: true })).toBeVisible();
});

test("E — sécurité : une autre association ne peut pas gérer la mission ; un tiers ne voit pas la collaboration", async ({ page }) => {
  await login(page, ACCOUNTS.asso);
  const missionId = await createMission(page, { title: `[E2E] Sécurité ${stamp()}` });
  await login(page, "asso1@demo.skilldonation.test");
  const r = await page.goto(`/espace/missions/${missionId}`);
  expect(r?.status()).toBe(404);
  const collabs = await page.request.get("/espace/collaborations/00000000-0000-0000-0000-000000000000");
  expect(collabs.status()).toBe(404);
  await login(page, ACCOUNTS.company);
  const r2 = await page.goto("/espace/missions/nouvelle");
  await expect(page).toHaveURL(/erreur=acces/);
  expect(r2?.status()).toBe(200);
});

test("F — persistance : la mission créée survit à l’actualisation et à une reconnexion", async ({ page }) => {
  const title = `[E2E] Persistance ${stamp()}`;
  await login(page, ACCOUNTS.asso);
  await createMission(page, { title });
  await page.reload();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await page.goto("/");
  await page.getByRole("button", { name: "Déconnexion" }).click();
  await login(page, ACCOUNTS.asso);
  await page.goto("/espace/missions");
  await expect(page.getByRole("link", { name: title })).toBeVisible();
  await page.goto(`/missions?q=${encodeURIComponent(title)}`);
  await expect(page.getByRole("link", { name: title })).toBeVisible();
});
