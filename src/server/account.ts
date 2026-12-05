import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { notifications, organizations, professionalProfiles, recommendations, subscriptions } from "@/db/schema";
import { isPlanForRole, PLANS } from "@/lib/plans";
import { DomainError } from "@/lib/result";
import type { CurrentUser } from "@/lib/session";
import { isSkillInCategory, type CategorySlug } from "@/lib/taxonomy";
import { audit, currentPlan, notify, ownOrganization } from "./shared";

export type ProfileInput = {
  title: string;
  bio: string;
  category: CategorySlug;
  extraCategories: CategorySlug[];
  skills: string[];
  causes: string[];
  languages: string;
  level: string;
  city: string | null;
  hoursPerWeek?: number;
  portfolioUrl: string | null;
  linkedinUrl: string | null;
  isPublic: boolean;
  recruiterContactConsent: boolean;
};

/** PROF-01 with plan quotas enforced server-side (AC03). */
export async function saveProfessionalProfile(actor: CurrentUser, input: ProfileInput) {
  if (actor.role !== "professional") throw new DomainError("FORBIDDEN", "Action réservée aux professionnels.");
  return db.transaction(async (tx) => {
    const plan = await currentPlan(tx, actor);
    const categories = [input.category, ...input.extraCategories.filter((c) => c !== input.category)];
    const unique = [...new Set(categories)];
    if (unique.length > plan.limits.categories) {
      throw new DomainError(
        "QUOTA_EXCEEDED",
        `Votre plan ${plan.name} permet ${plan.limits.categories} catégorie${plan.limits.categories > 1 ? "s" : ""} métier.`,
      );
    }
    const skills = [...new Set(input.skills)];
    if (skills.length > plan.limits.skills) {
      throw new DomainError("QUOTA_EXCEEDED", `Votre plan ${plan.name} permet ${plan.limits.skills} compétences.`);
    }
    if (!skills.every((s) => unique.some((c) => isSkillInCategory(c, s)))) {
      throw new DomainError("VALIDATION", "Chaque compétence doit appartenir à l’une de vos catégories.");
    }
    const values = {
      title: input.title,
      bio: input.bio,
      category: input.category,
      extraCategories: unique.slice(1),
      skills,
      causes: input.causes,
      languages: input.languages,
      level: input.level,
      city: input.city,
      hoursPerWeek: input.hoursPerWeek ?? null,
      portfolioUrl: input.portfolioUrl,
      linkedinUrl: input.linkedinUrl,
      isPublic: input.isPublic,
      recruiterContactConsent: input.recruiterContactConsent,
    };
    await tx
      .insert(professionalProfiles)
      .values({ userId: actor.id, ...values })
      .onConflictDoUpdate({ target: professionalProfiles.userId, set: values });
    await audit(tx, actor.id, "profile.update", "user", actor.id);
  });
}

export type OrganizationInput = {
  name: string;
  description: string;
  city: string | null;
  website: string | null;
  sector: string | null;
  legalId: string | null;
  representativeTitle: string | null;
  contactEmail: string | null;
  causes: string[];
};

export async function saveOrganization(actor: CurrentUser, input: OrganizationInput) {
  if (actor.role === "professional") throw new DomainError("FORBIDDEN", "Action réservée aux organisations.");
  return db.transaction(async (tx) => {
    const org = await ownOrganization(tx, actor, actor.role as "association" | "company");
    await tx.update(organizations).set(input).where(eq(organizations.id, org.id));
    await audit(tx, actor.id, "organization.update", "organization", org.id);
  });
}

/** SUB-01: simulated plan change, journaled. Never accepts prices from the client. */
export async function changePlan(actor: CurrentUser, planId: string) {
  if (!isPlanForRole(planId, actor.role)) throw new DomainError("VALIDATION", "Ce plan n’est pas disponible pour votre compte.");
  return db.transaction(async (tx) => {
    const before = await currentPlan(tx, actor);
    if (before.id === planId) throw new DomainError("CONFLICT", "C’est déjà votre plan actuel.");
    const now = new Date();
    const renewsAt = PLANS[planId].monthlyCents > 0 ? new Date(now.getTime() + 30 * 24 * 3600 * 1000) : null;
    await tx
      .insert(subscriptions)
      .values({ userId: actor.id, plan: planId, status: "active", startedAt: now, renewsAt, isSimulated: true })
      .onConflictDoUpdate({
        target: subscriptions.userId,
        set: { plan: planId, status: "active", startedAt: now, renewsAt, isSimulated: true },
      });
    await audit(tx, actor.id, "subscription.change", "user", actor.id, { from: before.id, to: planId, simulated: true });
    await notify(tx, {
      userId: actor.id,
      type: "subscription.changed",
      title: `Plan ${PLANS[planId].name} activé (simulation, aucun prélèvement)`,
      href: "/espace/abonnement",
      dedupeKey: `subscription.changed:${actor.id}:${now.getTime()}`,
    });
    return { from: before, to: PLANS[planId] };
  });
}

/** REV-01: only the beneficiary association approves, edits or declines. */
export async function decideRecommendation(
  actor: CurrentUser,
  input: { recommendationId: string; decision: "approve" | "decline"; text: string | null },
) {
  return db.transaction(async (tx) => {
    const org = await ownOrganization(tx, actor, "association");
    const [r] = await tx.select().from(recommendations).where(eq(recommendations.id, input.recommendationId)).limit(1).for("update");
    if (!r || r.associationId !== org.id) throw new DomainError("NOT_FOUND", "Recommandation introuvable.");
    if (r.status !== "proposed") throw new DomainError("CONFLICT", "Cette recommandation a déjà été traitée.");
    if (input.decision === "approve") {
      const text = (input.text ?? "").trim();
      if (text.length < 40) throw new DomainError("VALIDATION", "Rédigez au moins 40 caractères avant d’approuver.");
      if (text.includes("[À compléter")) throw new DomainError("VALIDATION", "Remplacez le passage « À compléter » avant d’approuver.");
      await tx.update(recommendations).set({ status: "approved", text, decidedAt: new Date() }).where(eq(recommendations.id, r.id));
      await notify(tx, {
        userId: r.professionalId,
        type: "recommendation.approved",
        title: `${org.name} a publié une recommandation sur votre travail`,
        href: `/talents/${r.professionalId}`,
        dedupeKey: `recommendation.approved:${r.id}`,
      });
    } else {
      await tx.update(recommendations).set({ status: "declined", decidedAt: new Date() }).where(eq(recommendations.id, r.id));
    }
    await audit(tx, actor.id, `recommendation.${input.decision}`, "recommendation", r.id);
  });
}

export async function markNotificationsRead(actor: CurrentUser, id: string | "all") {
  const where = [eq(notifications.userId, actor.id), isNull(notifications.readAt)];
  if (id !== "all") where.push(eq(notifications.id, id));
  await db.update(notifications).set({ readAt: new Date() }).where(and(...where));
}
