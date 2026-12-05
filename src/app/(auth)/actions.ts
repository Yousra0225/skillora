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
  if (!parsed.success) return fail("VALIDATION", "Certains champs sont à corriger.", fieldErrorsOf(parsed.error));
  const v = parsed.data;
  if (v.role !== "professional" && (!v.orgName || v.orgName.length < 2)) {
    return fail("VALIDATION", "Certains champs sont à corriger.", { orgName: ["Nom de l’organisation requis."] });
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
        "Impossible de créer un compte avec cette adresse. Si vous avez déjà un compte, connectez-vous.",
      );
    }
    console.error("signup failed", e);
    return fail("INTERNAL", "Une erreur est survenue. Réessayez dans un instant.");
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
  redirect("/espace?bienvenue=1");
}

export async function signInAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = signInSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return fail("VALIDATION", "Certains champs sont à corriger.", fieldErrorsOf(parsed.error));
  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() });
  } catch (e) {
    if (isAPIError(e)) return fail("INVALID_CREDENTIALS", "Email ou mot de passe incorrect.");
    console.error("signin failed", e);
    return fail("INTERNAL", "Une erreur est survenue. Réessayez dans un instant.");
  }
  const next = String(formData.get("next") ?? "");
  // Only same-site relative paths are allowed as redirect targets.
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/espace");
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}
