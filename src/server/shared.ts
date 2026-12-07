import "server-only";
import { eq } from "drizzle-orm";
import { db, type Tx } from "@/db";
import { auditEvents, notifications, organizations, subscriptions } from "@/db/schema";
import { defaultPlanFor, PLANS, type Plan, type PlanId } from "@/lib/plans";
import { DomainError } from "@/lib/result";
import type { CurrentUser } from "@/lib/session";

export type DbOrTx = Tx | typeof db;

export async function audit(
  tx: DbOrTx,
  actorId: string,
  action: string,
  targetType: string,
  targetId: string,
  metadata?: Record<string, unknown>,
) {
  await tx.insert(auditEvents).values({ actorId, action, targetType, targetId, metadata });
}

/** Persistent, deduplicated in-app notification (NOT-01). */
export async function notify(
  tx: DbOrTx,
  n: { userId: string; type: string; title: string; href: string; dedupeKey: string },
) {
  await tx.insert(notifications).values(n).onConflictDoNothing();
}

export async function ownOrganization(tx: DbOrTx, actor: CurrentUser, type: "association" | "company") {
  if (actor.role !== type) {
    throw new DomainError("FORBIDDEN", type === "association" ? "Only non-profits can do this." : "Only companies can do this.");
  }
  const [org] = await tx.select().from(organizations).where(eq(organizations.ownerId, actor.id)).limit(1);
  if (!org) throw new DomainError("FORBIDDEN", "No organization is linked to this account.");
  return org;
}

/** Current plan; users without a subscription row are on their role's free plan. */
export async function currentPlan(tx: DbOrTx, actor: Pick<CurrentUser, "id" | "role">): Promise<Plan> {
  const [sub] = await tx
    .select({ plan: subscriptions.plan, status: subscriptions.status })
    .from(subscriptions)
    .where(eq(subscriptions.userId, actor.id))
    .limit(1);
  const id = sub && sub.status === "active" && Object.hasOwn(PLANS, sub.plan) ? (sub.plan as PlanId) : defaultPlanFor(actor.role);
  return PLANS[id];
}
