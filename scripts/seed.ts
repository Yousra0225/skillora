/**
 * Demo seed — FICTIONAL data only (no real people or organizations).
 * Reproducible and non-destructive: if the reference demo account already exists,
 * the script exits without touching anything. It never deletes rows.
 *
 *   SEED_DEMO_PASSWORD=... npm run db:seed
 *
 * The demo password is never hard-coded: set SEED_DEMO_PASSWORD (12+ characters)
 * in .env.local or in the shell before running the script.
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

const DEMO_PASSWORD = process.env.SEED_DEMO_PASSWORD ?? "";
if (DEMO_PASSWORD.length < 12) throw new Error("SEED_DEMO_PASSWORD must be set (at least 12 characters)");
const REF_EMAIL = "asso@demo.skilldonation.test";

// Deterministic pseudo-random generator → same dataset on every fresh database.
let seed = 42;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)];
const days = (n: number) => new Date(Date.now() + n * 86400000);
const iso = (d: Date) => d.toISOString().slice(0, 10);

const FIRST = ["Lina", "Yanis", "Camille", "Ines", "Hugo", "Sofia", "Nathan", "Maya", "Rayan", "Chloe", "Adam", "Lea", "Mehdi", "Jade", "Lucas", "Nora", "Sami", "Emma", "Karim", "Zoe"];
const LAST = ["Demo-Martin", "Demo-Benali", "Demo-Laurent", "Demo-Haddad", "Demo-Petit", "Demo-Moreau", "Demo-Garcia", "Demo-Diallo", "Demo-Roux", "Demo-Fontaine"];
const CATS = Object.keys(SKILLS) as CategorySlug[];
const TITLES: Record<CategorySlug, string> = {
  web: "Web developer", design: "UX/UI designer", communication: "Communications officer", writing: "Writer and translator",
  data: "Data analyst", management: "Project manager", finance: "Management controller", training: "Digital trainer",
};
const ASSOS = [
  ["Neighbourhood Workshops (fictional)", "education", "Lyon"], ["Shared Health (fictional)", "health", "Marseille"],
  ["Access For All (fictional)", "disability", "Lille"], ["Common Ground (fictional)", "environment", "Nantes"],
  ["Solidarity Roof (fictional)", "poverty", "Paris"], ["Inclusion Bridges (fictional)", "inclusion", "Toulouse"],
  ["Open Stages (fictional)", "culture", "Bordeaux"], ["Shared Horizons (fictional)", "international", "Strasbourg"],
] as const;
const COMPANIES = [
  ["Nordic Consulting (fictional)", "Consulting"], ["Digital Workshop Ltd (fictional)", "Software"], ["Horizon Bank (fictional)", "Finance"],
  ["Verde Energy (fictional)", "Energy"], ["Lumen House (fictional)", "Retail"],
] as const;
const NEEDS: Record<CategorySlug, [string, string][]> = {
  web: [["Website redesign", "A mobile-friendly site to present our work"], ["Workshop sign-up form", "Replace paper sign-ups"], ["Website accessibility audit", "Identify the top accessibility blockers"]],
  design: [["Visual identity for the non-profit", "A simple logo and style guide"], ["Posters for the winter drive", "Three adaptable posters"], ["Volunteer user journey", "Understand where volunteers drop off"]],
  communication: [["Social media editorial plan", "Three months of scheduled posts"], ["Newsletter launch", "Template and first send"], ["Online fundraising campaign", "Strategy and messaging"]],
  writing: [["Regional grant application", "Writing and proofreading the application"], ["Welcome booklet translation", "Booklets in English and Arabic"], ["Annual activity report", "Layout and proofreading"]],
  data: [["Beneficiary dashboard", "Anonymised activity tracking"], ["CRM migration", "Centralise donor contacts"], ["Receipt automation", "Reduce manual data entry"]],
  management: [["Volunteer scheduling", "A shared tool and a method"], ["Internal process design", "Document the key tasks"]],
  finance: [["2027 budget forecast", "Build the budget and its assumptions"], ["Bookkeeping setup", "A simple chart of accounts and method"]],
  training: [["Digital inclusion workshops", "Four workshops for seniors"], ["Volunteer e-learning module", "Train new volunteers"]],
};
const LOREM_CTX =
  "Our (fictional) non-profit works with a diverse audience. This need came out of our team discussions: we lack the time and in-house skills to handle it properly, and a professional eye would save us several months.";

async function main() {
  const [existing] = await db.select({ id: s.user.id }).from(s.user).where(eq(s.user.email, REF_EMAIL)).limit(1);
  if (existing) {
    console.log("Seed already applied (reference account exists): nothing changed.");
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
        userId: id, title: `${TITLES[category]} ${i % 3 === 0 ? "junior" : i % 3 === 1 ? "experienced" : "senior"}`,
        bio: "Fictional demo profile. I give a few hours a month to non-profits for concrete deliverables.",
        category, extraCategories: premium ? [CATS[(i + 1) % CATS.length]] : [], skills, causes: [pick(["education", "health", "inclusion", "environment"])],
        languages: "French, English", level: i % 3 === 0 ? "junior" : i % 3 === 1 ? "intermediate" : "senior",
        city: pick(["Paris", "Lyon", "Lille", "Nantes", "Marseille"]), hoursPerWeek: 2 + (i % 6), isPublic: true, recruiterContactConsent: i % 2 === 0,
      });
      if (premium) await tx.insert(s.subscriptions).values({ userId: id, plan: "pro_premium", renewsAt: days(25), isSimulated: true });
      pros.push({ id, name, category, skills });
    }

    // ── Associations (8, verified — simulated) ──
    const assos: { id: string; ownerId: string; name: string; cause: string; city: string }[] = [];
    for (let i = 0; i < ASSOS.length; i++) {
      const [name, cause, city] = ASSOS[i];
      const ownerId = await mkUser(i === 0 ? REF_EMAIL : `asso${i}@demo.skilldonation.test`, `Representative ${i + 1} (demo)`, "association");
      const [org] = await tx.insert(s.organizations).values({
        ownerId, type: "association", name, city, causes: [cause], verification: "verified", representativeTitle: "Chair",
        description: `${name} is a demo non-profit. It works locally in ${city} and posts specific needs here for which it lacks skills.`,
      }).returning({ id: s.organizations.id });
      assos.push({ id: org.id, ownerId, name, cause, city });
    }

    // ── Companies (5; Connect + Impact) ──
    const companies: { id: string; ownerId: string }[] = [];
    for (let i = 0; i < COMPANIES.length; i++) {
      const [name, sector] = COMPANIES[i];
      const ownerId = await mkUser(i === 0 ? "entreprise@demo.skilldonation.test" : `entreprise${i}@demo.skilldonation.test`, `CSR manager ${i + 1} (demo)`, "company");
      const [org] = await tx.insert(s.organizations).values({
        ownerId, type: "company", name, sector, city: "Paris", causes: ["education", "inclusion"], verification: "verified",
        description: `${name} is a fictional company that funds targeted non-profit missions.`,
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
      const budget = paid ? (6 + (i % 5) * 3) * 10000 : null; // €600–1800
      const hours = paid ? 30 + (i % 4) * 15 : 6 + (i % 4) * 4;
      const skills = Object.keys(SKILLS[cat]).slice(0, 2);
      const lifecycle = i < 6 ? (i < 4 ? "completed" : "assigned") : i >= 26 ? "assigned" : "published";
      const [m] = await tx.insert(s.missions).values({
        associationId: asso.id, title: `${title} — ${asso.city}`, summary: `${summary}. Demo mission.`, context: LOREM_CTX,
        deliverables: "Main deliverable, documented and shared via a link, with a short getting-started guide.",
        successCriteria: "The team can use the deliverable without assistance.", category: cat, skills, cause: asso.cause,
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
          missionId: m.id, professionalId: p.id, status, availability: "4 h per week, starting now",
          message: "Hello, this mission matches my skills and I can commit to it regularly. (demo application)",
          decidedAt: assigned ? days(-20 + i) : null,
        }).returning({ id: s.applications.id });
        if (!assigned || k !== 0) continue;
        const done = i < 4;
        const status2 = done ? "completed" : i === 4 || i === 26 ? "submitted" : "in_progress";
        const [col] = await tx.insert(s.collaborations).values({
          missionId: m.id, applicationId: app.id, professionalId: p.id, associationId: m.asso.id, status: status2,
          completedAt: done ? days(-5 + i) : null,
          snapshot: { title: m.title, deliverables: "Documented main deliverable.", successCriteria: "Usable without assistance.", estimatedHours: m.hours, skills: m.skills, associationName: m.asso.name },
        }).returning({ id: s.collaborations.id });
        if (status2 !== "in_progress") {
          await tx.insert(s.deliverables).values({
            collaborationId: col.id, version: 1, url: "https://example.org/demo-deliverable", note: "Demo version.",
            status: done ? "accepted" : "submitted", authorId: p.id,
          });
        }
        if (done) {
          await tx.insert(s.portfolioEntries).values({
            collaborationId: col.id, professionalId: p.id, associationId: m.asso.id, missionId: m.id, title: m.title,
            associationName: m.asso.name, summary: "Documented main deliverable.", skills: m.skills, hours: m.hours,
            deliverableUrl: "https://example.org/demo-deliverable", completedAt: days(-5 + i),
            attestation: attestationText({ professionalName: p.name, associationName: m.asso.name, title: m.title, hours: m.hours, completedAt: days(-5 + i) }),
          });
          await tx.insert(s.recommendations).values({
            collaborationId: col.id, professionalId: p.id, associationId: m.asso.id,
            draft: `${p.name} completed “${m.title}” for ${m.asso.name}.`,
            text: i < 3 ? `${p.name} delivered clear, well-documented work that our team started using the following week. (demo recommendation)` : null,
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
        professionalId: p.id, title: `I offer: ${title.toLowerCase()}`, category: p.category, skills: p.skills.slice(0, 2),
        description: "Fictional demo service. I produce this deliverable for a non-profit, with a 30-minute kick-off and a final review meeting.",
        deliverables: "A finished deliverable and a user guide.", exclusions: "Maintenance beyond one month.",
        prerequisites: "A contact person available for the kick-off.", causes: [], estimatedHours: 5 + (i % 4) * 5,
        deliveryDays: 7 + (i % 3) * 7, capacity: 1 + (i % 3), locationMode: "remote", status: i % 12 === 11 ? "paused" : "published",
      }).returning({ id: s.serviceOffers.id });
      if (i < 5) {
        const asso = assos[(i + 2) % assos.length];
        const accepted = i < 2;
        const [r] = await tx.insert(s.serviceRequests).values({
          offerId: o.id, associationId: asso.id, requesterId: asso.ownerId, status: accepted ? "accepted" : "pending",
          message: "Hello, your service matches exactly what our team needs. Could we start this month? (demo request)",
          decidedAt: accepted ? days(-2) : null,
        }).returning({ id: s.serviceRequests.id });
        if (accepted) {
          await tx.insert(s.collaborations).values({
            serviceRequestId: r.id, professionalId: p.id, associationId: asso.id, status: "in_progress",
            snapshot: { title: `I offer: ${title.toLowerCase()}`, deliverables: "A finished deliverable and a user guide.", successCriteria: "Out of scope: maintenance beyond one month.", estimatedHours: 10, skills: p.skills.slice(0, 2), associationName: asso.name },
          });
        }
      }
    }
  });

  console.log("Seed applied. All demo accounts use the password from SEED_DEMO_PASSWORD.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
