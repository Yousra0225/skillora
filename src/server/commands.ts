import "server-only";
import { and, count, eq, max, ne, sql } from "drizzle-orm";
import { db, type Tx } from "@/db";
import {
  applications,
  collaborations,
  deliverables,
  fundings,
  missions,
  organizations,
  portfolioEntries,
  recommendations,
  user,
} from "@/db/schema";
import { DomainError } from "@/lib/result";
import type { CurrentUser } from "@/lib/session";
import {
  applicationsOpen,
  attestationText,
  checkFundingAmount,
  coordinationFeeCents,
  fundingOpen,
  recommendationDraft,
} from "./rules";
import { audit, currentPlan, notify, ownOrganization, type DbOrTx } from "./shared";
import { skillLabel } from "@/lib/taxonomy";

const ownAssociation = (tx: DbOrTx, actor: CurrentUser) => ownOrganization(tx, actor, "association");

// ─── Missions (MIS-01) ──────────────────────────────────────────────────────

export type MissionInput = {
  title: string;
  summary: string;
  context: string;
  deliverables: string;
  successCriteria: string;
  category: string;
  skills: string[];
  cause: string;
  level: string;
  estimatedHours: number;
  durationWeeks: number;
  applicationDeadline: string | null;
  locationMode: string;
  city: string | null;
  type: "skill_donation" | "paid";
  budgetCents: number | null;
  fundingDeadline: string | null;
  publish: boolean;
};

export async function createMission(actor: CurrentUser, input: MissionInput) {
  return db.transaction(async (tx) => {
    const org = await ownAssociation(tx, actor);
    if (input.publish && org.verification !== "verified") {
      throw new DomainError("NOT_VERIFIED", "Votre association doit être vérifiée avant de publier. Vous pouvez enregistrer un brouillon.");
    }
    const paid = input.type === "paid";
    const [m] = await tx
      .insert(missions)
      .values({
        associationId: org.id,
        title: input.title,
        summary: input.summary,
        context: input.context,
        deliverables: input.deliverables,
        successCriteria: input.successCriteria,
        category: input.category,
        skills: input.skills,
        cause: input.cause,
        level: input.level,
        estimatedHours: input.estimatedHours,
        durationWeeks: input.durationWeeks,
        applicationDeadline: input.applicationDeadline,
        locationMode: input.locationMode,
        city: input.city,
        type: input.type,
        budgetCents: paid ? input.budgetCents : null,
        fundingDeadline: paid ? input.fundingDeadline : null,
        fundingStatus: paid ? "seeking" : "not_required",
        lifecycle: input.publish ? "published" : "draft",
        publishedAt: input.publish ? new Date() : null,
      })
      .returning({ id: missions.id });
    await audit(tx, actor.id, input.publish ? "mission.publish" : "mission.draft", "mission", m.id);
    return m.id;
  });
}

export async function publishMission(actor: CurrentUser, missionId: string) {
  return db.transaction(async (tx) => {
    const org = await ownAssociation(tx, actor);
    if (org.verification !== "verified") throw new DomainError("NOT_VERIFIED", "Association non vérifiée.");
    const updated = await tx
      .update(missions)
      .set({ lifecycle: "published", publishedAt: new Date() })
      .where(and(eq(missions.id, missionId), eq(missions.associationId, org.id), eq(missions.lifecycle, "draft")))
      .returning({ id: missions.id });
    if (updated.length === 0) throw new DomainError("CONFLICT", "Cette mission ne peut pas être publiée.");
    await audit(tx, actor.id, "mission.publish", "mission", missionId);
  });
}

// ─── Applications (APP-01) ──────────────────────────────────────────────────

export async function applyToMission(
  actor: CurrentUser,
  input: { missionId: string; message: string; availability: string; portfolioUrl: string | null },
) {
  if (actor.role !== "professional") throw new DomainError("FORBIDDEN", "Seuls les professionnels peuvent candidater.");
  return db.transaction(async (tx) => {
    const [m] = await tx.select().from(missions).where(eq(missions.id, input.missionId)).limit(1).for("share");
    if (!m) throw new DomainError("NOT_FOUND", "Mission introuvable.");
    if (!applicationsOpen(m)) {
      const reason =
        m.fundingStatus === "seeking"
          ? "Cette mission attend encore son financement : les candidatures ouvriront quand elle sera financée à 100 %."
          : "Les candidatures sont fermées pour cette mission.";
      throw new DomainError("APPLICATIONS_CLOSED", reason);
    }
    const inserted = await tx
      .insert(applications)
      .values({
        missionId: m.id,
        professionalId: actor.id,
        message: input.message,
        availability: input.availability,
        portfolioUrl: input.portfolioUrl,
      })
      .onConflictDoNothing()
      .returning({ id: applications.id });
    if (inserted.length === 0) throw new DomainError("DUPLICATE", "Vous avez déjà candidaté à cette mission.");
    await audit(tx, actor.id, "application.create", "application", inserted[0].id);
    const [org] = await tx.select({ ownerId: organizations.ownerId }).from(organizations).where(eq(organizations.id, m.associationId));
    if (org) {
      await notify(tx, {
        userId: org.ownerId,
        type: "application.new",
        title: `Nouvelle candidature de ${actor.name} pour « ${m.title} »`,
        href: `/espace/missions/${m.id}`,
        dedupeKey: `application.new:${inserted[0].id}`,
      });
    }
    return inserted[0].id;
  });
}

export async function withdrawApplication(actor: CurrentUser, applicationId: string) {
  const updated = await db
    .update(applications)
    .set({ status: "withdrawn", decidedAt: new Date() })
    .where(and(eq(applications.id, applicationId), eq(applications.professionalId, actor.id), eq(applications.status, "pending")))
    .returning({ id: applications.id, missionId: applications.missionId });
  if (updated.length === 0) throw new DomainError("CONFLICT", "Cette candidature ne peut plus être retirée.");
  return updated[0].missionId;
}

export async function decideApplication(actor: CurrentUser, applicationId: string, decision: "accept" | "reject") {
  return db.transaction(async (tx) => {
    const org = await ownAssociation(tx, actor);
    const [app] = await tx.select().from(applications).where(eq(applications.id, applicationId)).limit(1);
    if (!app) throw new DomainError("NOT_FOUND", "Candidature introuvable.");
    // Lock the mission row: two concurrent acceptances serialize here.
    const [m] = await tx.select().from(missions).where(eq(missions.id, app.missionId)).limit(1).for("update");
    if (!m || m.associationId !== org.id) throw new DomainError("NOT_FOUND", "Candidature introuvable.");
    if (app.status !== "pending") throw new DomainError("CONFLICT", "Cette candidature a déjà été traitée.");

    if (decision === "reject") {
      await tx.update(applications).set({ status: "rejected", decidedAt: new Date() }).where(eq(applications.id, app.id));
      await audit(tx, actor.id, "application.reject", "application", app.id);
      await notify(tx, {
        userId: app.professionalId,
        type: "application.rejected",
        title: `Votre candidature pour « ${m.title} » n’a pas été retenue`,
        href: `/missions/${m.id}`,
        dedupeKey: `application.rejected:${app.id}`,
      });
      return { missionId: m.id, collaborationId: null };
    }

    if (!applicationsOpen(m)) throw new DomainError("CONFLICT", "Le poste de cette mission est déjà attribué ou fermé.");
    const now = new Date();
    await tx.update(applications).set({ status: "accepted", decidedAt: now }).where(eq(applications.id, app.id));
    // P0: one position — close the other pending applications.
    await tx
      .update(applications)
      .set({ status: "rejected", decidedAt: now })
      .where(and(eq(applications.missionId, m.id), eq(applications.status, "pending"), ne(applications.id, app.id)));
    await tx.update(missions).set({ lifecycle: "assigned" }).where(eq(missions.id, m.id));
    const [collab] = await tx
      .insert(collaborations)
      .values({
        missionId: m.id,
        applicationId: app.id,
        professionalId: app.professionalId,
        associationId: org.id,
        snapshot: {
          title: m.title,
          deliverables: m.deliverables,
          successCriteria: m.successCriteria,
          estimatedHours: m.estimatedHours,
          skills: m.skills,
          associationName: org.name,
        },
      })
      .returning({ id: collaborations.id });
    await audit(tx, actor.id, "application.accept", "application", app.id, { collaborationId: collab.id });
    await notify(tx, {
      userId: app.professionalId,
      type: "application.accepted",
      title: `Candidature acceptée : « ${m.title} ». La collaboration commence.`,
      href: `/espace/collaborations/${collab.id}`,
      dedupeKey: `application.accepted:${app.id}`,
    });
    return { missionId: m.id, collaborationId: collab.id };
  });
}

// ─── Collaboration & validation (COL-01, REV-01) ────────────────────────────

async function lockCollaboration(tx: Tx, collaborationId: string) {
  const [c] = await tx.select().from(collaborations).where(eq(collaborations.id, collaborationId)).limit(1).for("update");
  if (!c) throw new DomainError("NOT_FOUND", "Collaboration introuvable.");
  return c;
}

export async function submitDeliverable(actor: CurrentUser, input: { collaborationId: string; url: string; note: string }) {
  return db.transaction(async (tx) => {
    const c = await lockCollaboration(tx, input.collaborationId);
    if (c.professionalId !== actor.id) throw new DomainError("NOT_FOUND", "Collaboration introuvable.");
    if (c.status !== "in_progress" && c.status !== "revision_requested") {
      throw new DomainError("CONFLICT", "Un livrable est déjà en attente de validation, ou la collaboration est terminée.");
    }
    const [{ v }] = await tx
      .select({ v: max(deliverables.version) })
      .from(deliverables)
      .where(eq(deliverables.collaborationId, c.id));
    const version = (v ?? 0) + 1;
    await tx.insert(deliverables).values({ collaborationId: c.id, version, url: input.url, note: input.note, authorId: actor.id });
    await tx.update(collaborations).set({ status: "submitted" }).where(eq(collaborations.id, c.id));
    await audit(tx, actor.id, "deliverable.submit", "collaboration", c.id, { version });
    const [org] = await tx.select({ ownerId: organizations.ownerId }).from(organizations).where(eq(organizations.id, c.associationId));
    if (org) {
      await notify(tx, {
        userId: org.ownerId,
        type: "deliverable.submitted",
        title: `Livrable v${version} reçu pour « ${c.snapshot.title} »`,
        href: `/espace/collaborations/${c.id}`,
        dedupeKey: `deliverable.submitted:${c.id}:${version}`,
      });
    }
  });
}

async function assertAssociationOwner(tx: Tx, actor: CurrentUser, associationId: string) {
  const org = await ownAssociation(tx, actor);
  if (org.id !== associationId) throw new DomainError("NOT_FOUND", "Collaboration introuvable.");
  return org;
}

async function latestDeliverable(tx: Tx, collaborationId: string) {
  const [d] = await tx
    .select()
    .from(deliverables)
    .where(eq(deliverables.collaborationId, collaborationId))
    .orderBy(sql`${deliverables.version} desc`)
    .limit(1);
  if (!d) throw new DomainError("CONFLICT", "Aucun livrable à examiner.");
  return d;
}

export async function requestRevision(actor: CurrentUser, input: { collaborationId: string; feedback: string }) {
  return db.transaction(async (tx) => {
    const c = await lockCollaboration(tx, input.collaborationId);
    await assertAssociationOwner(tx, actor, c.associationId);
    if (c.status !== "submitted") throw new DomainError("CONFLICT", "Aucun livrable en attente de validation.");
    const d = await latestDeliverable(tx, c.id);
    await tx.update(deliverables).set({ status: "revision_requested", feedback: input.feedback }).where(eq(deliverables.id, d.id));
    await tx.update(collaborations).set({ status: "revision_requested" }).where(eq(collaborations.id, c.id));
    await audit(tx, actor.id, "deliverable.revision_requested", "collaboration", c.id, { version: d.version });
    await notify(tx, {
      userId: c.professionalId,
      type: "deliverable.revision",
      title: `Correction demandée sur « ${c.snapshot.title} » (v${d.version})`,
      href: `/espace/collaborations/${c.id}`,
      dedupeKey: `deliverable.revision:${c.id}:${d.version}`,
    });
  });
}

export async function validateCollaboration(actor: CurrentUser, collaborationId: string) {
  return db.transaction(async (tx) => {
    const c = await lockCollaboration(tx, collaborationId);
    const org = await assertAssociationOwner(tx, actor, c.associationId);
    if (c.status !== "submitted") throw new DomainError("CONFLICT", "Cette collaboration ne peut pas être validée dans son état actuel.");
    const d = await latestDeliverable(tx, c.id);
    const now = new Date();
    const [pro] = await tx.select({ name: user.name }).from(user).where(eq(user.id, c.professionalId)).limit(1);

    await tx.update(deliverables).set({ status: "accepted" }).where(eq(deliverables.id, d.id));
    await tx.update(collaborations).set({ status: "completed", completedAt: now }).where(eq(collaborations.id, c.id));
    if (c.missionId) await tx.update(missions).set({ lifecycle: "completed" }).where(eq(missions.id, c.missionId));
    // Unique collaboration_id makes a repeated validation unable to create a duplicate entry.
    await tx
      .insert(portfolioEntries)
      .values({
        collaborationId: c.id,
        professionalId: c.professionalId,
        associationId: org.id,
        missionId: c.missionId,
        title: c.snapshot.title,
        associationName: org.name,
        summary: c.snapshot.deliverables,
        skills: c.snapshot.skills,
        hours: c.snapshot.estimatedHours,
        deliverableUrl: d.url,
        attestation: attestationText({
          professionalName: pro?.name ?? "le professionnel",
          associationName: org.name,
          title: c.snapshot.title,
          hours: c.snapshot.estimatedHours,
          completedAt: now,
        }),
        completedAt: now,
      })
      .onConflictDoNothing();
    const [{ revisions }] = await tx
      .select({ revisions: count() })
      .from(deliverables)
      .where(and(eq(deliverables.collaborationId, c.id), eq(deliverables.status, "revision_requested")));
    await tx
      .insert(recommendations)
      .values({
        collaborationId: c.id,
        professionalId: c.professionalId,
        associationId: org.id,
        draft: recommendationDraft({
          professionalName: pro?.name ?? "Le professionnel",
          associationName: org.name,
          title: c.snapshot.title,
          skills: c.snapshot.skills.map(skillLabel),
          revisions,
        }),
      })
      .onConflictDoNothing();
    await audit(tx, actor.id, "collaboration.validate", "collaboration", c.id, { version: d.version });
    await notify(tx, {
      userId: c.professionalId,
      type: "collaboration.completed",
      title: `« ${c.snapshot.title} » est validée : une entrée a été ajoutée à votre portfolio`,
      href: `/espace/collaborations/${c.id}`,
      dedupeKey: `collaboration.completed:${c.id}`,
    });
  });
}

// ─── Funding simulation (FIN-01) ────────────────────────────────────────────

export async function simulateFunding(
  actor: CurrentUser,
  input: { missionId: string; amountCents: number; idempotencyKey: string; isAnonymous: boolean },
) {
  const role = actor.role;
  if (role !== "professional" && role !== "company") {
    throw new DomainError("FORBIDDEN", "Le financement est ouvert aux professionnels et aux entreprises.");
  }
  try {
    return await db.transaction(async (tx) => {
      // Idempotent replay: the same key returns the original result.
      const [prior] = await tx.select().from(fundings).where(eq(fundings.idempotencyKey, input.idempotencyKey)).limit(1);
      if (prior) {
        if (prior.funderId !== actor.id || prior.missionId !== input.missionId) {
          throw new DomainError("CONFLICT", "Requête de financement invalide.");
        }
        return { fundingId: prior.id, replayed: true, secured: false };
      }

      // Row lock on the mission serializes concurrent funders: no overshoot possible.
      const [m] = await tx.select().from(missions).where(eq(missions.id, input.missionId)).limit(1).for("update");
      if (!m) throw new DomainError("NOT_FOUND", "Mission introuvable.");
      if (!fundingOpen(m) || !m.budgetCents) throw new DomainError("FUNDING_CLOSED", "Cette mission n’accepte plus de financement.");

      const [{ confirmed }] = await tx
        .select({ confirmed: sql<number>`coalesce(sum(${fundings.amountCents}), 0)`.mapWith(Number) })
        .from(fundings)
        .where(and(eq(fundings.missionId, m.id), eq(fundings.status, "confirmed")));

      const check = checkFundingAmount(m.budgetCents, confirmed, input.amountCents);
      if (!check.ok) {
        const msg =
          check.code === "AMOUNT_INVALID"
            ? "Le montant doit être positif."
            : `Le montant dépasse le reste à financer (${(check.remaining / 100).toLocaleString("fr-FR")} €).`;
        throw new DomainError(check.code, msg);
      }

      let companyId: string | null = null;
      if (actor.role === "company") {
        const [org] = await tx.select({ id: organizations.id }).from(organizations).where(eq(organizations.ownerId, actor.id)).limit(1);
        if (!org) throw new DomainError("FORBIDDEN", "Aucune entreprise liée à ce compte.");
        companyId = org.id;
      }

      const [f] = await tx
        .insert(fundings)
        .values({
          missionId: m.id,
          funderId: actor.id,
          companyId,
          amountCents: input.amountCents,
          feeCents: coordinationFeeCents(input.amountCents, (await currentPlan(tx, actor)).feeBps),
          status: "confirmed",
          isAnonymous: actor.role === "company" ? false : input.isAnonymous,
          isSimulated: true,
          idempotencyKey: input.idempotencyKey,
        })
        .returning({ id: fundings.id });

      if (check.secured) {
        await tx.update(missions).set({ fundingStatus: "secured" }).where(eq(missions.id, m.id));
        await audit(tx, actor.id, "mission.funding_secured", "mission", m.id);
        const [org] = await tx.select({ ownerId: organizations.ownerId }).from(organizations).where(eq(organizations.id, m.associationId));
        const funders = await tx.selectDistinct({ id: fundings.funderId }).from(fundings).where(eq(fundings.missionId, m.id));
        const recipients = new Set([...(org ? [org.ownerId] : []), ...funders.map((f) => f.id)]);
        for (const userId of recipients) {
          await notify(tx, {
            userId,
            type: "mission.funded",
            title: `« ${m.title} » est financée à 100 % : les candidatures sont ouvertes`,
            href: `/missions/${m.id}`,
            dedupeKey: `mission.funded:${m.id}:${userId}`,
          });
        }
      }
      await audit(tx, actor.id, "funding.simulate", "funding", f.id, { amountCents: input.amountCents });
      return { fundingId: f.id, replayed: false, secured: check.secured };
    });
  } catch (e) {
    // Concurrent duplicate submit with the same key: unique violation → treat as replay.
    if (typeof e === "object" && e && "code" in e && (e as { code?: string }).code === "23505") {
      return { fundingId: null, replayed: true, secured: false };
    }
    const cause = (e as { cause?: { code?: string } })?.cause;
    if (cause?.code === "23505") return { fundingId: null, replayed: true, secured: false };
    throw e;
  }
}
