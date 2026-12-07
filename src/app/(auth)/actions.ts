"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isAPIError } from "better-auth/api";
import { db } from "@/db";
import { organizations, professionalProfiles } from "@/db/schema";
import { auth } from "@/lib/auth";
import { fail, type ActionState } from "@/lib/result";
import { fieldErrorsOf, signInSchema, signUpSchema } from "@/lib/validation";

const demoAutoVerify = () => process.env.DEMO_AUTO_VERIFY === "true";

export async function signUpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signUpSchema.safeParse({
    role: formData.get("role"),
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    orgName: formData.get("orgName") ?? undefined,
    terms: formData.get("terms"),
  });
  if (!parsed.success) return fail("VALIDATION", "Some fields need to be corrected.", fieldErrorsOf(parsed.error));
  const v = parsed.data;
  if (v.role !== "professional" && (!v.orgName || v.orgName.length < 2)) {
    return fail("VALIDATION", "Some fields need to be corrected.", { orgName: ["Organization name is required."] });
  }

  let userId: string;
  try {
    const res = await auth.api.signUpEmail({
      body: { name: v.name, email: v.email, password: v.password, role: v.role },
      headers: await headers(),
    });
    userId = res.user.id;
  } catch (e) {
    if (isAPIError(e)) {
      return fail(
        "SIGNUP_REJECTED",
        "Unable to create an account with this address. If you already have an account, please sign in.",
      );
    }
    console.error("signup failed", e);
    return fail("INTERNAL", "Something went wrong. Please try again in a moment.");
  }

  if (v.role === "professional") {
    await db.insert(professionalProfiles).values({ userId }).onConflictDoNothing();
  } else {
    await db
      .insert(organizations)
      .values({
        ownerId: userId,
        type: v.role,
        name: v.orgName!,
        // Demo mode only: verification is simulated and labelled as such in the UI.
        verification: demoAutoVerify() ? "verified" : "pending",
      })
      .onConflictDoNothing();
  }
  redirect("/dashboard?welcome=1");
}

export async function signInAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signInSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return fail("VALIDATION", "Some fields need to be corrected.", fieldErrorsOf(parsed.error));
  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() });
  } catch (e) {
    if (isAPIError(e)) return fail("INVALID_CREDENTIALS", "Incorrect email or password.");
    console.error("signin failed", e);
    return fail("INTERNAL", "Something went wrong. Please try again in a moment.");
  }
  const next = String(formData.get("next") ?? "");
  // Only same-site relative paths are allowed as redirect targets.
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
