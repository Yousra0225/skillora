import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/db";
import * as schema from "@/db/schema";

export const ROLES = ["professional", "association", "company"] as const;
export type Role = (typeof ROLES)[number];

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    // MVP: no transactional email provider; verification is a documented limitation.
    requireEmailVerification: false,
  },
  user: {
    additionalFields: {
      role: { type: "string", required: true, input: true },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  databaseHooks: {
    user: {
      create: {
        before: async (u) => {
          // Role is chosen at sign-up only and must be one of the three public roles.
          if (!ROLES.includes((u as { role?: string }).role as Role)) {
            return false;
          }
          return { data: u };
        },
      },
      update: {
        before: async (u) => {
          // Never allow role changes through the auth API.
          const { role: _ignored, ...rest } = u as Record<string, unknown>;
          return { data: rest };
        },
      },
    },
  },
  plugins: [nextCookies()],
});
