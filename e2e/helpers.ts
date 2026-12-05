import { expect, type Page } from "@playwright/test";

export const PASSWORD = "demo-skilldonation-2026";
export const ACCOUNTS = {
  asso: "asso@demo.skilldonation.test",
  pro: "pro@demo.skilldonation.test",
  pro2: "pro2@demo.skilldonation.test",
  company: "entreprise@demo.skilldonation.test",
  companyConnect: "entreprise1@demo.skilldonation.test",
};

export async function login(page: Page, email: string) {
  await page.context().clearCookies();
  await page.goto("/connexion");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mot de passe").fill(PASSWORD);
  await page.getByRole("button", { name: "Se connecter" }).click();
  await expect(page).toHaveURL(/\/espace/);
}

export async function createMission(page: Page, opts: { title: string; paid?: { budget: string } }) {
  await page.goto("/espace/missions/nouvelle");
  if (opts.paid) {
    await page.getByRole("radio", { name: /Mission rémunérée/ }).check();
    await page.getByLabel("Budget (€)").fill(opts.paid.budget);
    const d = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    await page.getByLabel("Date limite de collecte").fill(d);
  }
  await page.getByLabel("Titre").fill(opts.title);
  await page.getByLabel("Résumé").fill("Mission créée par un test automatisé de bout en bout.");
  await page.getByLabel("Contexte").fill("Contexte de test automatisé : ce texte dépasse cinquante caractères pour passer la validation.");
  await page.getByLabel("Livrables attendus").fill("Un livrable de test transmis par lien.");
  await page.getByLabel("Catégorie métier").selectOption("web");
  await page.getByRole("checkbox", { name: "Front-end" }).check();
  await page.getByLabel("Cause").selectOption("education");
  await page.getByLabel("Niveau souhaité").selectOption("junior");
  await page.getByLabel("Charge estimée (heures)").fill("4");
  await page.getByLabel("Durée (semaines)").fill("1");
  await page.getByRole("button", { name: "Publier", exact: true }).click();
  await expect(page).toHaveURL(/\/espace\/missions\/[0-9a-f-]{36}/);
  return page.url().match(/missions\/([0-9a-f-]{36})/)![1];
}
