import "server-only";
import { and, count, eq, inArray, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { collaborations, organizations, professionalProfiles, serviceOffers, serviceRequests } from "@/db/schema";
import { DomainError } from "@/lib/result";
import type { CurrentUser } from "@/lib/session";
import { audit, currentPlan, notify, ownOrganization, type DbOrTx } from "./shared";

export type OfferInput = {
  title: string;
  description: string;
  deliverables: string;
  exclusions: string;
  prerequisites: string;
  category: string;
  skills: string[];
  causes: string[];
  estimatedHours: number;
  deliveryDays: number;
  capacity: number;
  locationMode: string;
};

function assertProfessional(actor: CurrentUser) {
  if (actor.role !== "professional") throw new DomainError("FORBIDDEN", "Action réservée aux professionnels.");
}

/** Categories the professional may publish in: main + plan-allowed extras (PROF-01). */
async function allowedCategories(tx: DbOrTx, actor: CurrentUser) {
  const [p] = await tx.select().from(professionalProfiles).where(eq(professionalProfiles.userId, actor.id)).limit(1);
  if (!p?.category || !p.title) {
    throw new DomainError("PROFILE_INCOMPLETE", "Complétez d’abord votre profil (titre, catégorie, compétences).");
  }
  const plan = await currentPlan(tx, actor);
  return [p.category, ...p.extraCategories].slice(0, plan.limits.categories);
}

/** Locks the professional's profile row so concurrent publications cannot exceed the quota. */
async function assertOfferQuota(tx: DbOrTx, actor: CurrentUser, excludingOfferId?: string) {
  await tx.select({ id: professionalProfiles.userId }).from(professionalProfiles).where(eq(professionalProfiles.userId, actor.id)).for("update");
  const plan = await currentPlan(tx, actor);
  const where = [eq(serviceOffers.professionalId, actor.id), eq(serviceOffers.status, "published")];
  if (excludingOfferId) where.push(notInArray(serviceOffers.id, [excludingOfferId]));
  const [{ n }] = await tx.select({ n: count() }).from(serviceOffers).where(and(...where));
  if (n >= plan.limits.activeOffers) {
    throw new DomainError(
      "QUOTA_EXCEEDED",
      `Votre plan ${plan.name} permet ${plan.limits.activeOffers} prestations actives. Mettez une prestation en pause ou passez à Premium.`,
    );
  }
}

export async function createOffer(actor: CurrentUser, input: OfferInput, publish: boolean) {
  assertProfessional(actor);
  return db.transaction(async (tx) => {
    const allowed = await allowedCategories(tx, actor);
    if (!allowed.includes(input.category)) {
      throw new DomainError("CATEGORY_NOT_ALLOWED", "Cette catégorie ne fait pas partie des catégories de votre profil.");
    }
    if (publish) await assertOfferQuota(tx, actor);
    const [o] = await tx
      .insert(serviceOffers)
      .values({ ...input, professionalId: actor.id, status: publish ? "published" : "draft" })
      .returning({ id: serviceOffers.id });
    await audit(tx, actor.id, publish ? "offer.publish" : "offer.draft", "offer", o.id);
    return o.id;
  });
}

export async function setOfferStatus(actor: CurrentUser, offerId: string, status: "published" | "paused" | "archived") {
  assertProfessional(actor);
  return db.transaction(async (tx) => {
    const [o] = await tx.select().from(serviceOffers).where(eq(serviceOffers.id, offerId)).limit(1).for("update");
    if (!o || o.professionalId !== actor.id) throw new DomainError("NOT_FOUND", "Prestation introuvable.");
    if (o.status === "archived") throw new DomainError("CONFLICT", "Une prestation archivée ne peut plus changer d’état.");
    if (status === "published") {
      const allowed = await allowedCategories(tx, actor);
      if (!allowed.includes(o.category)) {
        throw new DomainError("CATEGORY_NOT_ALLOWED", "La catégorie de cette prestation n’est plus active sur votre plan.");
      }
      await assertOfferQuota(tx, actor, o.id);
    }
    await tx.update(serviceOffers).set({ status }).where(eq(serviceOffers.id, o.id));
    await audit(tx, actor.id, `offer.${status}`, "offer", o.id);
  });
}

export async function requestService(
  actor: CurrentUser,
  input: { offerId: string; message: string; desiredDate: string | null },
) {
  return db.transaction(async (tx) => {
    const org = await ownOrganization(tx, actor, "association");
    if (org.verification !== "verified") {
      throw new DomainError("NOT_VERIFIED", "Votre association doit être vérifiée pour demander une prestation.");
    }
    const [o] = await tx.select().from(serviceOffers).where(eq(serviceOffers.id, input.offerId)).limit(1);
    if (!o || o.status !== "published") throw new DomainError("UNAVAILABLE", "Cette prestation n’accepte pas de demande actuellement.");
    const inserted = await tx
      .insert(serviceRequests)
      .values({ offerId: o.id, associationId: org.id, requesterId: actor.id, message: input.message, desiredDate: input.desiredDate })
      .onConflictDoNothing()
      .returning({ id: serviceRequests.id });
    if (inserted.length === 0) throw new DomainError("DUPLICATE", "Vous avez déjà une demande en attente pour cette prestation.");
    await audit(tx, actor.id, "request.create", "service_request", inserted[0].id);
    await notify(tx, {
      userId: o.professionalId,
      type: "request.new",
      title: `${org.name} demande votre prestation « ${o.title} »`,
      href: `/espace/demandes`,
      dedupeKey: `request.new:${inserted[0].id}`,
    });
    return inserted[0].id;
  });
}

export async function withdrawRequest(actor: CurrentUser, requestId: string) {
  return db.transaction(async (tx) => {
    const org = await ownOrganization(tx, actor, "association");
    const updated = await tx
      .update(serviceRequests)
      .set({ status: "withdrawn", decidedAt: new Date() })
      .where(and(eq(serviceRequests.id, requestId), eq(serviceRequests.associationId, org.id), eq(serviceRequests.status, "pending")))
      .returning({ id: serviceRequests.id });
    if (updated.length === 0) throw new DomainError("CONFLICT", "Cette demande ne peut plus être retirée.");
    await audit(tx, actor.id, "request.withdraw", "service_request", requestId);
  });
}

/** SVC-02: atomic acceptance reserves a slot and creates exactly one collaboration. */
export async function decideRequest(
  actor: CurrentUser,
  input: { requestId: string; decision: "accept" | "decline"; response: string | null },
) {
  assertProfessional(actor);
  return db.transaction(async (tx) => {
    const [r] = await tx.select().from(serviceRequests).where(eq(serviceRequests.id, input.requestId)).limit(1);
    if (!r) throw new DomainError("NOT_FOUND", "Demande introuvable.");
    // Lock the offer: concurrent acceptances serialize on capacity.
    const [o] = await tx.select().from(serviceOffers).where(eq(serviceOffers.id, r.offerId)).limit(1).for("update");
    if (!o || o.professionalId !== actor.id) throw new DomainError("NOT_FOUND", "Demande introuvable.");
    if (r.status !== "pending") throw new DomainError("CONFLICT", "Cette demande a déjà été traitée.");
    const now = new Date();

    if (input.decision === "decline") {
      await tx
        .update(serviceRequests)
        .set({ status: "declined", responseMessage: input.response, decidedAt: now })
        .where(eq(serviceRequests.id, r.id));
      await audit(tx, actor.id, "request.decline", "service_request", r.id);
      await notify(tx, {
        userId: r.requesterId,
        type: "request.declined",
        title: `Votre demande pour « ${o.title} » a été déclinée`,
        href: `/espace/demandes`,
        dedupeKey: `request.declined:${r.id}`,
      });
      return { collaborationId: null };
    }

    const [{ reserved }] = await tx
      .select({ reserved: count() })
      .from(collaborations)
      .innerJoin(serviceRequests, eq(collaborations.serviceRequestId, serviceRequests.id))
      .where(and(eq(serviceRequests.offerId, o.id), inArray(collaborations.status, ["in_progress", "submitted", "revision_requested"])));
    if (reserved >= o.capacity) {
      throw new DomainError("NO_SLOT", "Tous vos créneaux pour cette prestation sont occupés. Terminez une collaboration ou augmentez la capacité.");
    }

    const [org] = await tx.select({ name: organizations.name }).from(organizations).where(eq(organizations.id, r.associationId)).limit(1);
    await tx
      .update(serviceRequests)
      .set({ status: "accepted", responseMessage: input.response, decidedAt: now })
      .where(eq(serviceRequests.id, r.id));
    const [collab] = await tx
      .insert(collaborations)
      .values({
        serviceRequestId: r.id,
        professionalId: actor.id,
        associationId: r.associationId,
        snapshot: {
          title: o.title,
          deliverables: o.deliverables,
          successCriteria: o.exclusions ? `Hors périmètre : ${o.exclusions}` : "",
          estimatedHours: o.estimatedHours,
          skills: o.skills,
          associationName: org?.name ?? "Association",
        },
      })
      .returning({ id: collaborations.id });
    await audit(tx, actor.id, "request.accept", "service_request", r.id, { collaborationId: collab.id });
    await notify(tx, {
      userId: r.requesterId,
      type: "request.accepted",
      title: `${actor.name} a accepté votre demande « ${o.title} »`,
      href: `/espace/collaborations/${collab.id}`,
      dedupeKey: `request.accepted:${r.id}`,
    });
    return { collaborationId: collab.id };
  });
}
