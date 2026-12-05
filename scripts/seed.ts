/**
 * Demo seed — FICTIONAL data only (no real people or organizations).
 * Reproducible and non-destructive: if the reference demo account already exists,
 * the script exits without touching anything. It never deletes rows.
 *
 *   npm run db:seed
 */
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool } from "@neondatabase/serverless";
import { hashPassword } from "better-auth/crypto";
import * as s from "../src/db/schema";
import { SKILLS, type CategorySlug } from "../src/lib/taxonomy";
import { attestationText } from "../src/server/rules";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const pool = new Pool({ connectionString: url });
const db = drizzle(pool, { schema: s, casing: "snake_case" });

export const DEMO_PASSWORD = "demo-skilldonation-2026";
const REF_EMAIL = "asso@demo.skilldonation.test";

// Deterministic pseudo-random generator → same dataset on every fresh database.
let seed = 42;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
const days = (n: number) => new Date(Date.now() + n * 86400000);
const iso = (d: Date) => d.toISOString().slice(0, 10);

const FIRST = ["Lina", "Yanis", "Camille", "Inès", "Hugo", "Sofia", "Nathan", "Maya", "Rayan", "Chloé", "Adam", "Léa", "Mehdi", "Jade", "Lucas", "Nora", "Sami", "Emma", "Karim", "Zoé"];
const LAST = ["Démo-Martin", "Démo-Benali", "Démo-Laurent", "Démo-Haddad", "Démo-Petit", "Démo-Moreau", "Démo-Garcia", "Démo-Diallo", "Démo-Roux", "Démo-Fontaine"];
const CATS = Object.keys(SKILLS) as CategorySlug[];
const TITLES: Record<CategorySlug, string> = {
  web: "Développeur·se web", design: "Designer UX/UI", communication: "Chargé·e de communication", writing: "Rédacteur·rice et traducteur·rice",
  data: "Analyste data", management: "Cheffe de projet", finance: "Contrôleur·se de gestion", training: "Formateur·rice numérique",
};
const ASSOS = [
  ["Les Ateliers du Quartier (fictif)", "education", "Lyon"], ["Santé Partagée (fictif)", "health", "Marseille"],
  ["Accès Pour Tous (fictif)", "disability", "Lille"], ["Terre Commune (fictif)", "environment", "Nantes"],
  ["Toit Solidaire (fictif)", "poverty", "Paris"], ["Ponts d’Inclusion (fictif)", "inclusion", "Toulouse"],
  ["Scènes Ouvertes (fictif)", "culture", "Bordeaux"], ["Horizons Partagés (fictif)", "international", "Strasbourg"],
] as const;
const COMPANIES = [
  ["Nordique Conseil (fictif)", "Conseil"], ["Atelier Numérique SAS (fictif)", "Logiciel"], ["Banque Horizon (fictif)", "Finance"],
  ["Verde Énergies (fictif)", "Énergie"], ["Maison Lumen (fictif)", "Distribution"],
] as const;
const NEEDS: Record<CategorySlug, [string, string][]> = {
  web: [["Refonte du site vitrine", "Un site lisible sur mobile pour présenter nos actions"], ["Formulaire d’inscription aux ateliers", "Remplacer les inscriptions papier"], ["Audit d’accessibilité du site", "Identifier les blocages RGAA prioritaires"]],
  design: [["Identité visuelle de l’association", "Un logo et une charte simples"], ["Affiches pour la collecte d’hiver", "Trois affiches déclinables"], ["Parcours utilisateur des bénévoles", "Comprendre où les bénévoles décrochent"]],
  communication: [["Plan éditorial réseaux sociaux", "Trois mois de publications planifiées"], ["Lancement d’une newsletter", "Modèle et premier envoi"], ["Campagne de collecte en ligne", "Stratégie et messages"]],
  writing: [["Dossier de subvention régionale", "Rédaction et relecture du dossier"], ["Traduction de livrets d’accueil", "Livrets en anglais et en arabe"], ["Rapport d’activité annuel", "Mise en forme et relecture"]],
  data: [["Tableau de bord des bénéficiaires", "Suivi anonymisé de l’activité"], ["Migration vers un CRM", "Centraliser les contacts donateurs"], ["Automatisation des reçus", "Réduire la saisie manuelle"]],
  management: [["Organisation du planning bénévole", "Un outil partagé et une méthode"], ["Structuration des process internes", "Documenter les tâches clés"]],
  finance: [["Budget prévisionnel 2027", "Construire le budget et ses hypothèses"], ["Mise en place de la tenue comptable", "Plan comptable simple et méthode"]],
  training: [["Ateliers d’inclusion numérique", "Quatre ateliers pour des seniors"], ["Module e-learning bénévoles", "Former les nouveaux bénévoles"]],
};
const LOREM_CTX =
  "Notre association (fictive) intervient auprès d’un public varié. Ce besoin est issu de nos échanges en équipe : nous manquons de temps et de compétences internes pour le traiter correctement, et un regard professionnel nous ferait gagner plusieurs mois.";

async function main() {
  const [existing] = await db.select({ id: s.user.id }).from(s.user).where(eq(s.user.email, REF_EMAIL)).limit(1);
  if (existing) {
    console.log("Seed déjà appliqué (compte de référence présent) : aucune modification.");
    return;
  }
  const password = await hashPassword(DEMO_PASSWORD);

  await db.transaction(async (tx) => {
    const mkUser = async (email: string, name: string, role: "professional" | "association" | "company") => {
      const id = randomUUID();
      await tx.insert(s.user).values({ id, email, name, role, emailVerified: true });
      await tx.insert(s.account).values({ id: randomUUID(), accountId: id, providerId: "credential", userId: id, password });
      return id;
    };

    // ── Professionals (20; 5 Premium) ──
    const pros: { id: string; name: string; category: CategorySlug; skills: string[] }[] = [];
    for (let i = 0; i < 20; i++) {
      const name = `${FIRST[i]} ${LAST[i % LAST.length]}`;
      const email = i === 0 ? "pro@demo.skilldonation.test" : i === 1 ? "premium@demo.skilldonation.test" : `pro${i}@demo.skilldonation.test`;
      const id = await mkUser(email, name, "professional");
      const category = CATS[i % CATS.length];
      const skills = Object.keys(SKILLS[category]).slice(0, 2 + (i % 3));
      const premium = i === 1 || i % 6 === 5;
      await tx.insert(s.professionalProfiles).values({
        userId: id, title: `${TITLES[category]} ${i % 3 === 0 ? "junior" : i % 3 === 1 ? "confirmé·e" : "senior"}`,
        bio: "Profil de démonstration fictif. J’offre quelques heures par mois à des associations pour des livrables concrets.",
        category, extraCategories: premium ? [CATS[(i + 1) % CATS.length]] : [], skills, causes: [pick(["education", "health", "inclusion", "environment"])],
        languages: "Français, anglais", level: i % 3 === 0 ? "junior" : i % 3 === 1 ? "intermediate" : "senior",
        city: pick(["Paris", "Lyon", "Lille", "Nantes", "Marseille"]), hoursPerWeek: 2 + (i % 6), isPublic: true, recruiterContactConsent: i % 2 === 0,
      });
      if (premium) await tx.insert(s.subscriptions).values({ userId: id, plan: "pro_premium", renewsAt: days(25), isSimulated: true });
      pros.push({ id, name, category, skills });
    }

    // ── Associations (8, verified — simulated) ──
    const assos: { id: string; ownerId: string; name: string; cause: string; city: string }[] = [];
    for (let i = 0; i < ASSOS.length; i++) {
      const [name, cause, city] = ASSOS[i];
      const ownerId = await mkUser(i === 0 ? REF_EMAIL : `asso${i}@demo.skilldonation.test`, `Représentant·e ${i + 1} (démo)`, "association");
      const [org] = await tx.insert(s.organizations).values({
        ownerId, type: "association", name, city, causes: [cause], verification: "verified", representativeTitle: "Présidente",
        description: `${name} est une association de démonstration. Elle agit localement à ${city} et publie ici des besoins précis pour lesquels elle manque de compétences.`,
      }).returning({ id: s.organizations.id });
      assos.push({ id: org.id, ownerId, name, cause, city });
    }

    // ── Companies (5; Connect + Impact) ──
    const companies: { id: string; ownerId: string }[] = [];
    for (let i = 0; i < COMPANIES.length; i++) {
      const [name, sector] = COMPANIES[i];
      const ownerId = await mkUser(i === 0 ? "entreprise@demo.skilldonation.test" : `entreprise${i}@demo.skilldonation.test`, `Responsable RSE ${i + 1} (démo)`, "company");
      const [org] = await tx.insert(s.organizations).values({
        ownerId, type: "company", name, sector, city: "Paris", causes: ["education", "inclusion"], verification: "verified",
        description: `${name} est une entreprise fictive qui finance des missions associatives ciblées.`,
      }).returning({ id: s.organizations.id });
      if (i === 1) await tx.insert(s.subscriptions).values({ userId: ownerId, plan: "company_connect", renewsAt: days(20) });
      if (i === 2) await tx.insert(s.subscriptions).values({ userId: ownerId, plan: "company_impact", renewsAt: days(20) });
      companies.push({ id: org.id, ownerId });
    }

    // ── Missions (30) ──
    // 0–11 skill donation (0–5 completed/in progress, 6–11 open), 12–19 paid seeking (partial), 20–25 paid secured, 26–29 paid secured & assigned
    const missions: { id: string; asso: (typeof assos)[number]; cat: CategorySlug; title: string; skills: string[]; hours: number; budget: number | null }[] = [];
    for (let i = 0; i < 30; i++) {
      const asso = assos[i % assos.length];
      const cat = CATS[(i * 3) % CATS.length];
      const [title, summary] = NEEDS[cat][i % NEEDS[cat].length];
      const paid = i >= 12;
      const budget = paid ? (6 + (i % 5) * 3) * 10000 : null; // 600–1800 €
      const hours = paid ? 30 + (i % 4) * 15 : 6 + (i % 4) * 4;
      const skills = Object.keys(SKILLS[cat]).slice(0, 2);
      const lifecycle = i < 6 ? (i < 4 ? "completed" : "assigned") : i >= 26 ? "assigned" : "published";
      const [m] = await tx.insert(s.missions).values({
        associationId: asso.id, title: `${title} — ${asso.city}`, summary: `${summary}. Mission de démonstration.`, context: LOREM_CTX,
        deliverables: "Livrable principal documenté, transmis par lien, avec une courte notice de prise en main.",
        successCriteria: "L’équipe peut utiliser le livrable sans assistance.", category: cat, skills, cause: asso.cause,
        level: pick(["junior", "intermediate", "senior"]), estimatedHours: hours, durationWeeks: paid ? 6 : 2,
        applicationDeadline: iso(days(20 + i)), locationMode: i % 3 === 0 ? "hybrid" : "remote", city: asso.city,
        type: paid ? "paid" : "skill_donation", budgetCents: budget, fundingDeadline: paid ? iso(days(30 + i)) : null,
        lifecycle, fundingStatus: !paid ? "not_required" : i >= 20 ? "secured" : "seeking", publishedAt: days(-30 + i),
      }).returning({ id: s.missions.id });
      missions.push({ id: m.id, asso, cat, title: `${title} — ${asso.city}`, skills, hours, budget });
    }

    // ── Fundings: partial for 12–19, complete for 20–29 ──
    for (let i = 12; i < 30; i++) {
      const m = missions[i];
      const parts = i < 20 ? [0.3 + (i % 3) * 0.15] : [0.6, 0.4];
      let left = m.budget!;
      for (let k = 0; k < parts.length; k++) {
        const amount = k === parts.length - 1 && i >= 20 ? left : Math.round((m.budget! * parts[k]) / 100) * 100;
        left -= amount;
        const company = (i + k) % 3 !== 0;
        const c = companies[(i + k) % companies.length];
        const funder = company ? c.ownerId : pros[(i + k) % pros.length].id;
        await tx.insert(s.fundings).values({
          missionId: m.id, funderId: funder, companyId: company ? c.id : null, amountCents: amount,
          feeCents: company ? Math.round(amount * 0.05) : 0, status: "confirmed", isAnonymous: !company && k % 2 === 1,
          isSimulated: true, idempotencyKey: `seed-${i}-${k}`,
        });
      }
    }

    // ── Applications & collaborations ──
    const proFor = (i: number) => pros[(i * 7) % pros.length];
    for (let i = 0; i < 30; i++) {
      const m = missions[i];
      const assigned = i < 6 || i >= 26;
      const openForApps = (i >= 6 && i < 12) || (i >= 20 && i < 26);
      if (!assigned && !openForApps) continue;
      const candidates = [proFor(i), pros[(i * 7 + 3) % pros.length]];
      for (let k = 0; k < candidates.length; k++) {
        const p = candidates[k];
        const status = assigned ? (k === 0 ? "accepted" : "rejected") : "pending";
        const [app] = await tx.insert(s.applications).values({
          missionId: m.id, professionalId: p.id, status, availability: "4 h par semaine, dès maintenant",
          message: "Bonjour, cette mission correspond à mes compétences et je peux m’y consacrer régulièrement. (candidature de démonstration)",
          decidedAt: assigned ? days(-20 + i) : null,
        }).returning({ id: s.applications.id });
        if (!assigned || k !== 0) continue;
        const done = i < 4;
        const status2 = done ? "completed" : i === 4 || i === 26 ? "submitted" : "in_progress";
        const [col] = await tx.insert(s.collaborations).values({
          missionId: m.id, applicationId: app.id, professionalId: p.id, associationId: m.asso.id, status: status2,
          completedAt: done ? days(-5 + i) : null,
          snapshot: { title: m.title, deliverables: "Livrable principal documenté.", successCriteria: "Utilisable sans assistance.", estimatedHours: m.hours, skills: m.skills, associationName: m.asso.name },
        }).returning({ id: s.collaborations.id });
        if (status2 !== "in_progress") {
          await tx.insert(s.deliverables).values({
            collaborationId: col.id, version: 1, url: "https://example.org/livrable-demo", note: "Version de démonstration.",
            status: done ? "accepted" : "submitted", authorId: p.id,
          });
        }
        if (done) {
          await tx.insert(s.portfolioEntries).values({
            collaborationId: col.id, professionalId: p.id, associationId: m.asso.id, missionId: m.id, title: m.title,
            associationName: m.asso.name, summary: "Livrable principal documenté.", skills: m.skills, hours: m.hours,
            deliverableUrl: "https://example.org/livrable-demo", completedAt: days(-5 + i),
            attestation: attestationText({ professionalName: p.name, associationName: m.asso.name, title: m.title, hours: m.hours, completedAt: days(-5 + i) }),
          });
          await tx.insert(s.recommendations).values({
            collaborationId: col.id, professionalId: p.id, associationId: m.asso.id,
            draft: `${p.name} a réalisé « ${m.title} » pour ${m.asso.name}.`,
            text: i < 3 ? `${p.name} a livré un travail clair et documenté, utilisé dès la semaine suivante par notre équipe. (recommandation de démonstration)` : null,
            status: i < 3 ? "approved" : "proposed", decidedAt: i < 3 ? days(-3) : null,
          });
        }
      }
    }

    // ── Service offers (25) and requests ──
    for (let i = 0; i < 25; i++) {
      const p = pros[i % pros.length];
      const [title] = NEEDS[p.category][i % NEEDS[p.category].length];
      const [o] = await tx.insert(s.serviceOffers).values({
        professionalId: p.id, title: `J’offre : ${title.toLowerCase()}`, category: p.category, skills: p.skills.slice(0, 2),
        description: "Prestation de démonstration fictive. Je réalise ce livrable pour une association, avec un cadrage initial de 30 minutes et un point de restitution.",
        deliverables: "Un livrable finalisé et une notice d’utilisation.", exclusions: "Maintenance au-delà d’un mois.",
        prerequisites: "Un interlocuteur disponible pour le cadrage.", causes: [], estimatedHours: 5 + (i % 4) * 5,
        deliveryDays: 7 + (i % 3) * 7, capacity: 1 + (i % 3), locationMode: "remote", status: i % 12 === 11 ? "paused" : "published",
      }).returning({ id: s.serviceOffers.id });
      if (i < 5) {
        const asso = assos[(i + 2) % assos.length];
        const accepted = i < 2;
        const [r] = await tx.insert(s.serviceRequests).values({
          offerId: o.id, associationId: asso.id, requesterId: asso.ownerId, status: accepted ? "accepted" : "pending",
          message: "Bonjour, votre prestation répond exactement à un besoin de notre équipe. Pouvons-nous démarrer ce mois-ci ? (demande de démonstration)",
          decidedAt: accepted ? days(-2) : null,
        }).returning({ id: s.serviceRequests.id });
        if (accepted) {
          await tx.insert(s.collaborations).values({
            serviceRequestId: r.id, professionalId: p.id, associationId: asso.id, status: "in_progress",
            snapshot: { title: `J’offre : ${title.toLowerCase()}`, deliverables: "Un livrable finalisé et une notice d’utilisation.", successCriteria: "Hors périmètre : maintenance au-delà d’un mois.", estimatedHours: 10, skills: p.skills.slice(0, 2), associationName: asso.name },
          });
        }
      }
    }
  });

  console.log("Seed appliqué. Mot de passe de tous les comptes de démo :", DEMO_PASSWORD);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
