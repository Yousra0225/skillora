import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth, ROLES, type Role } from "./auth";
import { db } from "@/db";
import { organizations } from "@/db/schema";

export type CurrentUser = { id: string; name: string; email: string; role: Role };

/** Reads the session once per request; returns null when signed out. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const s = await auth.api.getSession({ headers: await headers() });
  if (!s) return null;
  const role = (s.user as { role?: string }).role as Role;
  if (!ROLES.includes(role)) return null;
  return { id: s.user.id, name: s.user.name, email: s.user.email, role };
});

export async function requireUser(): Promise<CurrentUser> {
  const u = await getCurrentUser();
  if (!u) redirect("/sign-in");
  return u;
}

export async function requireRole<R extends Role>(...roles: R[]): Promise<CurrentUser & { role: R }> {
  const u = await requireUser();
  if (!roles.includes(u.role as R)) redirect("/dashboard?error=access");
  return u as CurrentUser & { role: R };
}

/** Organization owned by the current user (association or company). */
export const getOwnOrganization = cache(async (userId: string) => {
  const [org] = await db.select().from(organizations).where(eq(organizations.ownerId, userId)).limit(1);
  return org ?? null;
});
