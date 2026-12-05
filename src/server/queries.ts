import "server-only";
import { and, count, desc, eq, ilike, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  applications,
  collaborations,
  deliverables,
  fundings,
  missions,
  organizations,
  notifications,
  portfolioEntries,
  professionalProfiles,
  recommendations,
  serviceOffers,
  serviceRequests,
  subscriptions,
  user,
} from "@/db/schema";
import type { MissionKind } from "./rules";

export const PAGE_SIZE = 12;

/** Sum of confirmed funding per mission, computed in SQL (only confirmed counts — FIN-01). */
const fundedCents = sql<number>`coalesce((
  select sum(${fundings.amountCents}) from ${fundings}
  where ${fundings.missionId} = ${missions.id} and ${fundings.status} = 'confirmed'
), 0)`.mapWith(Number);

const catalogColumns = {
  id: missions.id,
  title: missions.title,
  summary: missions.summary,
  category: missions.category,
  cause: missions.cause,
  type: missions.type,
  lifecycle: missions.lifecycle,
  fundingStatus: missions.fundingStatus,
  budgetCents: missions.budgetCents,
  estimatedHours: missions.estimatedHours,
  durationWeeks: missions.durationWeeks,
  locationMode: missions.locationMode,
  city: missions.city,
  applicationDeadline: missions.applicationDeadline,
  fundingDeadline: missions.fundingDeadline,
  publishedAt: missions.publishedAt,
  associationId: organizations.id,
  associationName: organizations.name,
  fundedCents,
};

export type CatalogFilters = {
  q?: string;
  category?: string;
  cause?: string;
  kind?: MissionKind;
  location?: string;
  skill?: string;
  duration?: "short" | "medium" | "long";
  sort?: "recent" | "deadline";
  page: number;
};

const escapeLike = (q: string) => `%${q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;

/** Public catalogue (CAT-02): published and assigned missions, server-side filters and pagination. */
export async function listPublicMissions(f: CatalogFilters) {
  const where: SQL[] = [inArray(missions.lifecycle, ["published", "assigned"])];
  if (f.q) {
    const term = `%${f.q.replace(/[%_\\]/g, (c) => `\\${c}`)}%`;
    where.push(or(ilike(missions.title, term), ilike(missions.summary, term), ilike(organizations.name, term))!);
  }
  if (f.category) where.push(eq(missions.category, f.category));
  if (f.cause) where.push(eq(missions.cause, f.cause));
  if (f.location) where.push(eq(missions.locationMode, f.location));
  if (f.skill) where.push(sql`${f.skill} = any(${missions.skills})`);
  if (f.duration === "short") where.push(sql`${missions.estimatedHours} <= 20`);
  if (f.duration === "medium") where.push(sql`${missions.estimatedHours} between 21 and 80`);
  if (f.duration === "long") where.push(sql`${missions.estimatedHours} > 80`);
  if (f.kind === "skill_donation") where.push(eq(missions.type, "skill_donation"));
  if (f.kind === "to_fund") where.push(and(eq(missions.type, "paid"), eq(missions.fundingStatus, "seeking"))!);
  if (f.kind === "funded") where.push(and(eq(missions.type, "paid"), eq(missions.fundingStatus, "secured"))!);

  const condition = and(...where);
  const [rows, [{ total }]] = await Promise.all([
    db
      .select(catalogColumns)
      .from(missions)
      .innerJoin(organizations, eq(missions.associationId, organizations.id))
      .where(condition)
      .orderBy(
        sql`case when ${missions.lifecycle} = 'published' then 0 else 1 end`,
        f.sort === "deadline"
          ? sql`coalesce(${missions.applicationDeadline}, ${missions.fundingDeadline}) asc nulls last`
          : desc(missions.publishedAt),
      )
      .limit(PAGE_SIZE)
      .offset((f.page - 1) * PAGE_SIZE),
    db
      .select({ total: count() })
      .from(missions)
      .innerJoin(organizations, eq(missions.associationId, organizations.id))
      .where(condition),
  ]);
  return { rows, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export type CatalogMission = Awaited<ReturnType<typeof listPublicMissions>>["rows"][number];

export async function getMissionDetail(id: string) {
  const [row] = await db
    .select({
      mission: missions,
      association: {
        id: organizations.id,
        name: organizations.name,
        description: organizations.description,
        city: organizations.city,
        website: organizations.website,
        verification: organizations.verification,
        ownerId: organizations.ownerId,
      },
      fundedCents,
    })
    .from(missions)
    .innerJoin(organizations, eq(missions.associationId, organizations.id))
    .where(eq(missions.id, id))
    .limit(1);
  return row ?? null;
}

export async function getPublicFunders(missionId: string) {
  return db
    .select({
      id: fundings.id,
      amountCents: fundings.amountCents,
      isAnonymous: fundings.isAnonymous,
      createdAt: fundings.createdAt,
      funderName: user.name,
      companyName: organizations.name,
    })
    .from(fundings)
    .innerJoin(user, eq(fundings.funderId, user.id))
    .leftJoin(organizations, eq(fundings.companyId, organizations.id))
    .where(and(eq(fundings.missionId, missionId), eq(fundings.status, "confirmed")))
    .orderBy(desc(fundings.createdAt))
    .limit(20);
}

export async function getApplicationOf(missionId: string, professionalId: string) {
  const [a] = await db
    .select()
    .from(applications)
    .where(and(eq(applications.missionId, missionId), eq(applications.professionalId, professionalId)))
    .limit(1);
  return a ?? null;
}

export async function getProfessionalProfile(userId: string) {
  const [row] = await db
    .select({ profile: professionalProfiles, name: user.name, role: user.role })
    .from(user)
    .leftJoin(professionalProfiles, eq(professionalProfiles.userId, user.id))
    .where(eq(user.id, userId))
    .limit(1);
  return row ?? null;
}

export async function getPublicPortfolio(professionalId: string) {
  return db
    .select()
    .from(portfolioEntries)
    .where(and(eq(portfolioEntries.professionalId, professionalId), eq(portfolioEntries.isPublic, true)))
    .orderBy(desc(portfolioEntries.completedAt));
}

export async function listTalents() {
  return db
    .select({
      id: user.id,
      name: user.name,
      title: professionalProfiles.title,
      category: professionalProfiles.category,
      level: professionalProfiles.level,
      city: professionalProfiles.city,
      skills: professionalProfiles.skills,
      completed: sql<number>`(select count(*) from ${portfolioEntries} where ${portfolioEntries.professionalId} = ${user.id})`.mapWith(Number),
    })
    .from(professionalProfiles)
    .innerJoin(user, eq(professionalProfiles.userId, user.id))
    .where(and(eq(professionalProfiles.isPublic, true), sql`${professionalProfiles.title} <> ''`))
    .orderBy(desc(sql`4`), desc(professionalProfiles.updatedAt))
    .limit(60);
}

// ─── Private views (callers must authorize first) ───────────────────────────

export async function listAssociationMissions(associationId: string) {
  return db
    .select({
      ...catalogColumns,
      pendingApplications: sql<number>`(select count(*) from ${applications} where ${applications.missionId} = ${missions.id} and ${applications.status} = 'pending')`.mapWith(Number),
      collaborationId: collaborations.id,
      collaborationStatus: collaborations.status,
    })
    .from(missions)
    .innerJoin(organizations, eq(missions.associationId, organizations.id))
    .leftJoin(collaborations, eq(collaborations.missionId, missions.id))
    .where(eq(missions.associationId, associationId))
    .orderBy(desc(missions.updatedAt));
}

export async function listMissionApplications(missionId: string) {
  return db
    .select({
      id: applications.id,
      status: applications.status,
      message: applications.message,
      availability: applications.availability,
      portfolioUrl: applications.portfolioUrl,
      createdAt: applications.createdAt,
      professionalId: user.id,
      name: user.name,
      title: professionalProfiles.title,
      level: professionalProfiles.level,
    })
    .from(applications)
    .innerJoin(user, eq(applications.professionalId, user.id))
    .leftJoin(professionalProfiles, eq(professionalProfiles.userId, user.id))
    .where(eq(applications.missionId, missionId))
    .orderBy(applications.createdAt);
}

export async function listProfessionalApplications(professionalId: string) {
  return db
    .select({
      id: applications.id,
      status: applications.status,
      createdAt: applications.createdAt,
      missionId: missions.id,
      missionTitle: missions.title,
      associationName: organizations.name,
      collaborationId: collaborations.id,
      collaborationStatus: collaborations.status,
    })
    .from(applications)
    .innerJoin(missions, eq(applications.missionId, missions.id))
    .innerJoin(organizations, eq(missions.associationId, organizations.id))
    .leftJoin(collaborations, eq(collaborations.applicationId, applications.id))
    .where(eq(applications.professionalId, professionalId))
    .orderBy(desc(applications.createdAt));
}

export async function getCollaboration(id: string) {
  const [row] = await db
    .select({
      collaboration: collaborations,
      professionalName: user.name,
      associationName: organizations.name,
      associationOwnerId: organizations.ownerId,
    })
    .from(collaborations)
    .innerJoin(user, eq(collaborations.professionalId, user.id))
    .innerJoin(organizations, eq(collaborations.associationId, organizations.id))
    .where(eq(collaborations.id, id))
    .limit(1);
  return row ?? null;
}

export async function listDeliverables(collaborationId: string) {
  return db
    .select()
    .from(deliverables)
    .where(eq(deliverables.collaborationId, collaborationId))
    .orderBy(desc(deliverables.version));
}

export async function listFundingsBy(funderId: string) {
  return db
    .select({
      id: fundings.id,
      amountCents: fundings.amountCents,
      feeCents: fundings.feeCents,
      status: fundings.status,
      createdAt: fundings.createdAt,
      missionId: missions.id,
      missionTitle: missions.title,
      fundingStatus: missions.fundingStatus,
      associationName: organizations.name,
    })
    .from(fundings)
    .innerJoin(missions, eq(fundings.missionId, missions.id))
    .innerJoin(organizations, eq(missions.associationId, organizations.id))
    .where(eq(fundings.funderId, funderId))
    .orderBy(desc(fundings.createdAt));
}

export async function listMissionsSeekingFunds(limit = 6) {
  return db
    .select(catalogColumns)
    .from(missions)
    .innerJoin(organizations, eq(missions.associationId, organizations.id))
    .where(and(eq(missions.lifecycle, "published"), eq(missions.fundingStatus, "seeking")))
    .orderBy(desc(missions.publishedAt))
    .limit(limit);
}

export async function platformCounts() {
  const [row] = await db
    .select({
      open: sql<number>`(select count(*) from ${missions} where ${missions.lifecycle} = 'published')`.mapWith(Number),
      completed: sql<number>`(select count(*) from ${collaborations} where ${collaborations.status} = 'completed')`.mapWith(Number),
      funded: sql<number>`(select coalesce(sum(${fundings.amountCents}), 0) from ${fundings} where ${fundings.status} = 'confirmed')`.mapWith(Number),
    })
    .from(sql`(select 1) as one`);
  return row;
}

// ─── Service offers ─────────────────────────────────────────────────────────

const reservedSlots = sql<number>`(
  select count(*) from ${collaborations} c join ${serviceRequests} r on c.service_request_id = r.id
  where r.offer_id = ${serviceOffers.id} and c.status in ('in_progress','submitted','revision_requested')
)`.mapWith(Number);

const offerColumns = {
  id: serviceOffers.id,
  title: serviceOffers.title,
  description: serviceOffers.description,
  category: serviceOffers.category,
  skills: serviceOffers.skills,
  estimatedHours: serviceOffers.estimatedHours,
  deliveryDays: serviceOffers.deliveryDays,
  capacity: serviceOffers.capacity,
  locationMode: serviceOffers.locationMode,
  status: serviceOffers.status,
  updatedAt: serviceOffers.updatedAt,
  professionalId: user.id,
  professionalName: user.name,
  professionalTitle: professionalProfiles.title,
  reserved: reservedSlots,
};

export type OfferFilters = { q?: string; category?: string; cause?: string; page: number };

export async function listPublicOffers(f: OfferFilters) {
  const where: SQL[] = [eq(serviceOffers.status, "published")];
  if (f.q) {
    const term = escapeLike(f.q);
    where.push(or(ilike(serviceOffers.title, term), ilike(serviceOffers.description, term), ilike(user.name, term))!);
  }
  if (f.category) where.push(eq(serviceOffers.category, f.category));
  if (f.cause) where.push(sql`${f.cause} = any(${serviceOffers.causes})`);
  const condition = and(...where);
  const [rows, [{ total }]] = await Promise.all([
    db
      .select(offerColumns)
      .from(serviceOffers)
      .innerJoin(user, eq(serviceOffers.professionalId, user.id))
      .leftJoin(professionalProfiles, eq(professionalProfiles.userId, user.id))
      .where(condition)
      .orderBy(desc(serviceOffers.updatedAt))
      .limit(PAGE_SIZE)
      .offset((f.page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(serviceOffers).innerJoin(user, eq(serviceOffers.professionalId, user.id)).where(condition),
  ]);
  return { rows, total, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export type CatalogOffer = Awaited<ReturnType<typeof listPublicOffers>>["rows"][number];

export async function getOfferDetail(id: string) {
  const [row] = await db
    .select({ offer: serviceOffers, professionalName: user.name, profile: professionalProfiles, reserved: reservedSlots })
    .from(serviceOffers)
    .innerJoin(user, eq(serviceOffers.professionalId, user.id))
    .leftJoin(professionalProfiles, eq(professionalProfiles.userId, user.id))
    .where(eq(serviceOffers.id, id))
    .limit(1);
  return row ?? null;
}

export async function listOwnOffers(professionalId: string) {
  return db
    .select(offerColumns)
    .from(serviceOffers)
    .innerJoin(user, eq(serviceOffers.professionalId, user.id))
    .leftJoin(professionalProfiles, eq(professionalProfiles.userId, user.id))
    .where(eq(serviceOffers.professionalId, professionalId))
    .orderBy(desc(serviceOffers.updatedAt));
}

export async function getPendingRequest(offerId: string, associationId: string) {
  const [r] = await db
    .select({ id: serviceRequests.id })
    .from(serviceRequests)
    .where(and(eq(serviceRequests.offerId, offerId), eq(serviceRequests.associationId, associationId), eq(serviceRequests.status, "pending")))
    .limit(1);
  return r ?? null;
}

const requestColumns = {
  id: serviceRequests.id,
  status: serviceRequests.status,
  message: serviceRequests.message,
  desiredDate: serviceRequests.desiredDate,
  responseMessage: serviceRequests.responseMessage,
  createdAt: serviceRequests.createdAt,
  offerId: serviceOffers.id,
  offerTitle: serviceOffers.title,
  associationId: organizations.id,
  associationName: organizations.name,
  professionalName: user.name,
  collaborationId: collaborations.id,
};

export async function listRequestsReceived(professionalId: string) {
  return db
    .select(requestColumns)
    .from(serviceRequests)
    .innerJoin(serviceOffers, eq(serviceRequests.offerId, serviceOffers.id))
    .innerJoin(organizations, eq(serviceRequests.associationId, organizations.id))
    .innerJoin(user, eq(serviceOffers.professionalId, user.id))
    .leftJoin(collaborations, eq(collaborations.serviceRequestId, serviceRequests.id))
    .where(eq(serviceOffers.professionalId, professionalId))
    .orderBy(sql`case when ${serviceRequests.status} = 'pending' then 0 else 1 end`, desc(serviceRequests.createdAt));
}

export async function listRequestsSent(associationId: string) {
  return db
    .select(requestColumns)
    .from(serviceRequests)
    .innerJoin(serviceOffers, eq(serviceRequests.offerId, serviceOffers.id))
    .innerJoin(organizations, eq(serviceRequests.associationId, organizations.id))
    .innerJoin(user, eq(serviceOffers.professionalId, user.id))
    .leftJoin(collaborations, eq(collaborations.serviceRequestId, serviceRequests.id))
    .where(eq(serviceRequests.associationId, associationId))
    .orderBy(desc(serviceRequests.createdAt));
}

// ─── Collaborations, recommendations ────────────────────────────────────────

export async function listCollaborations(by: { professionalId?: string; associationId?: string }) {
  const cond = by.professionalId ? eq(collaborations.professionalId, by.professionalId) : eq(collaborations.associationId, by.associationId!);
  return db
    .select({
      id: collaborations.id,
      status: collaborations.status,
      snapshot: collaborations.snapshot,
      updatedAt: collaborations.updatedAt,
      source: sql<"mission" | "service">`case when ${collaborations.missionId} is null then 'service' else 'mission' end`,
      professionalName: user.name,
      associationName: organizations.name,
    })
    .from(collaborations)
    .innerJoin(user, eq(collaborations.professionalId, user.id))
    .innerJoin(organizations, eq(collaborations.associationId, organizations.id))
    .where(cond)
    .orderBy(sql`case when ${collaborations.status} in ('completed','cancelled') then 1 else 0 end`, desc(collaborations.updatedAt));
}

export async function getRecommendationFor(collaborationId: string) {
  const [r] = await db.select().from(recommendations).where(eq(recommendations.collaborationId, collaborationId)).limit(1);
  return r ?? null;
}

export async function listApprovedRecommendations(professionalId: string) {
  return db
    .select({
      id: recommendations.id,
      text: recommendations.text,
      decidedAt: recommendations.decidedAt,
      associationName: organizations.name,
      associationId: organizations.id,
      title: sql<string>`${collaborations.snapshot}->>'title'`,
    })
    .from(recommendations)
    .innerJoin(organizations, eq(recommendations.associationId, organizations.id))
    .innerJoin(collaborations, eq(recommendations.collaborationId, collaborations.id))
    .where(and(eq(recommendations.professionalId, professionalId), eq(recommendations.status, "approved")))
    .orderBy(desc(recommendations.decidedAt));
}

export async function countPendingRecommendations(associationId: string) {
  const [{ n }] = await db
    .select({ n: count() })
    .from(recommendations)
    .where(and(eq(recommendations.associationId, associationId), eq(recommendations.status, "proposed")));
  return n;
}

// ─── Plans, notifications ───────────────────────────────────────────────────

export async function getSubscription(userId: string) {
  const [s] = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
  return s ?? null;
}

export async function listNotifications(userId: string, limit = 50) {
  return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(limit);
}

export async function unreadCount(userId: string) {
  const [{ n }] = await db
    .select({ n: count() })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
  return n;
}

// ─── Organizations ──────────────────────────────────────────────────────────

export async function getPublicOrganization(id: string) {
  const [org] = await db
    .select({
      id: organizations.id,
      type: organizations.type,
      name: organizations.name,
      description: organizations.description,
      sector: organizations.sector,
      city: organizations.city,
      country: organizations.country,
      website: organizations.website,
      causes: organizations.causes,
      verification: organizations.verification,
      createdAt: organizations.createdAt,
    })
    .from(organizations)
    .where(eq(organizations.id, id))
    .limit(1);
  return org ?? null;
}

export async function listOrganizationPublicMissions(associationId: string) {
  return db
    .select(catalogColumns)
    .from(missions)
    .innerJoin(organizations, eq(missions.associationId, organizations.id))
    .where(and(eq(missions.associationId, associationId), inArray(missions.lifecycle, ["published", "assigned", "completed"])))
    .orderBy(desc(missions.publishedAt))
    .limit(30);
}

export async function listAssociationAchievements(associationId: string) {
  return db
    .select({
      id: portfolioEntries.id,
      title: portfolioEntries.title,
      completedAt: portfolioEntries.completedAt,
      professionalId: portfolioEntries.professionalId,
      professionalName: user.name,
      hours: portfolioEntries.hours,
    })
    .from(portfolioEntries)
    .innerJoin(user, eq(portfolioEntries.professionalId, user.id))
    .where(and(eq(portfolioEntries.associationId, associationId), eq(portfolioEntries.isPublic, true)))
    .orderBy(desc(portfolioEntries.completedAt))
    .limit(20);
}

/** Companies (non-anonymous by design) that funded this association's missions. */
export async function listAssociationFunders(associationId: string) {
  return db
    .select({
      companyId: organizations.id,
      companyName: organizations.name,
      total: sql<number>`sum(${fundings.amountCents})`.mapWith(Number),
    })
    .from(fundings)
    .innerJoin(missions, eq(fundings.missionId, missions.id))
    .innerJoin(organizations, eq(fundings.companyId, organizations.id))
    .where(and(eq(missions.associationId, associationId), eq(fundings.status, "confirmed")))
    .groupBy(organizations.id, organizations.name)
    .orderBy(desc(sql`3`));
}

export async function listCompanyFundings(companyId: string) {
  return db
    .select({
      id: fundings.id,
      amountCents: fundings.amountCents,
      createdAt: fundings.createdAt,
      missionId: missions.id,
      missionTitle: missions.title,
      fundingStatus: missions.fundingStatus,
      lifecycle: missions.lifecycle,
      associationId: missions.associationId,
      associationName: sql<string>`(select name from ${organizations} o where o.id = ${missions.associationId})`,
    })
    .from(fundings)
    .innerJoin(missions, eq(fundings.missionId, missions.id))
    .where(and(eq(fundings.companyId, companyId), eq(fundings.status, "confirmed")))
    .orderBy(desc(fundings.createdAt));
}

export async function listAssociations(limit = 12) {
  return db
    .select({
      id: organizations.id,
      name: organizations.name,
      description: organizations.description,
      city: organizations.city,
      causes: organizations.causes,
      verification: organizations.verification,
      openMissions: sql<number>`(select count(*) from ${missions} where ${missions.associationId} = ${organizations.id} and ${missions.lifecycle} = 'published')`.mapWith(Number),
    })
    .from(organizations)
    .where(eq(organizations.type, "association"))
    .orderBy(desc(sql`7`), organizations.name)
    .limit(limit);
}

// ─── Dashboards: every number is computed from the database ────────────────

export async function professionalStats(userId: string) {
  const [row] = await db
    .select({
      pendingApplications: sql<number>`(select count(*) from ${applications} where ${applications.professionalId} = ${userId} and ${applications.status} = 'pending')`.mapWith(Number),
      activeCollaborations: sql<number>`(select count(*) from ${collaborations} where ${collaborations.professionalId} = ${userId} and ${collaborations.status} in ('in_progress','submitted','revision_requested'))`.mapWith(Number),
      completed: sql<number>`(select count(*) from ${portfolioEntries} where ${portfolioEntries.professionalId} = ${userId})`.mapWith(Number),
      hours: sql<number>`(select coalesce(sum(${portfolioEntries.hours}),0) from ${portfolioEntries} where ${portfolioEntries.professionalId} = ${userId})`.mapWith(Number),
      pendingRequests: sql<number>`(select count(*) from ${serviceRequests} r join ${serviceOffers} o on r.offer_id = o.id where o.professional_id = ${userId} and r.status = 'pending')`.mapWith(Number),
      activeOffers: sql<number>`(select count(*) from ${serviceOffers} where ${serviceOffers.professionalId} = ${userId} and ${serviceOffers.status} = 'published')`.mapWith(Number),
    })
    .from(sql`(select 1) as one`);
  return row;
}

export async function associationStats(associationId: string) {
  const [row] = await db
    .select({
      published: sql<number>`(select count(*) from ${missions} where ${missions.associationId} = ${associationId} and ${missions.lifecycle} = 'published')`.mapWith(Number),
      drafts: sql<number>`(select count(*) from ${missions} where ${missions.associationId} = ${associationId} and ${missions.lifecycle} = 'draft')`.mapWith(Number),
      pendingApplications: sql<number>`(select count(*) from ${applications} a join ${missions} m on a.mission_id = m.id where m.association_id = ${associationId} and a.status = 'pending')`.mapWith(Number),
      toReview: sql<number>`(select count(*) from ${collaborations} where ${collaborations.associationId} = ${associationId} and ${collaborations.status} = 'submitted')`.mapWith(Number),
      completed: sql<number>`(select count(*) from ${collaborations} where ${collaborations.associationId} = ${associationId} and ${collaborations.status} = 'completed')`.mapWith(Number),
      raised: sql<number>`(select coalesce(sum(f.amount_cents),0) from ${fundings} f join ${missions} m on f.mission_id = m.id where m.association_id = ${associationId} and f.status = 'confirmed')`.mapWith(Number),
    })
    .from(sql`(select 1) as one`);
  return row;
}

export async function funderStats(userId: string) {
  const [row] = await db
    .select({
      total: sql<number>`(select coalesce(sum(${fundings.amountCents}),0) from ${fundings} where ${fundings.funderId} = ${userId} and ${fundings.status} = 'confirmed')`.mapWith(Number),
      missions: sql<number>`(select count(distinct ${fundings.missionId}) from ${fundings} where ${fundings.funderId} = ${userId} and ${fundings.status} = 'confirmed')`.mapWith(Number),
      secured: sql<number>`(select count(distinct f.mission_id) from ${fundings} f join ${missions} m on f.mission_id = m.id where f.funder_id = ${userId} and f.status = 'confirmed' and m.funding_status = 'secured')`.mapWith(Number),
      associations: sql<number>`(select count(distinct m.association_id) from ${fundings} f join ${missions} m on f.mission_id = m.id where f.funder_id = ${userId} and f.status = 'confirmed')`.mapWith(Number),
      completed: sql<number>`(select count(distinct f.mission_id) from ${fundings} f join ${missions} m on f.mission_id = m.id where f.funder_id = ${userId} and f.status = 'confirmed' and m.lifecycle = 'completed')`.mapWith(Number),
    })
    .from(sql`(select 1) as one`);
  return row;
}

/** Public teaser numbers (no content): published missions per derived kind. */
export async function missionCountsByKind() {
  const [row] = await db
    .select({
      donation: sql<number>`count(*) filter (where ${missions.type} = 'skill_donation')`.mapWith(Number),
      toFund: sql<number>`count(*) filter (where ${missions.type} = 'paid' and ${missions.fundingStatus} = 'seeking')`.mapWith(Number),
      funded: sql<number>`count(*) filter (where ${missions.type} = 'paid' and ${missions.fundingStatus} = 'secured')`.mapWith(Number),
    })
    .from(missions)
    .where(eq(missions.lifecycle, "published"));
  return row;
}

export async function countPublishedOffers() {
  const [{ n }] = await db.select({ n: count() }).from(serviceOffers).where(eq(serviceOffers.status, "published"));
  return n;
}
