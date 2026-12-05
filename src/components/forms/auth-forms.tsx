"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { signInAction, signUpAction } from "@/app/(auth)/actions";
import { initialState } from "@/lib/result";
import { Field, FieldError, FormAlert, SubmitButton } from "../form-bits";

export function SignInForm({ next }: { next?: string }) {
  const [state, action] = useActionState(signInAction, initialState);
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormAlert state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <Field name="email" label="Email" type="email" autoComplete="email" required errors={state.fieldErrors?.email} />
      <Field
        name="password"
        label="Mot de passe"
        type="password"
        autoComplete="current-password"
        required
        errors={state.fieldErrors?.password}
      />
      <SubmitButton pendingLabel="Connexion…">Se connecter</SubmitButton>
      <p className="text-sm text-fg-2">
        Mot de passe oublié : la récupération par email n’est pas disponible dans cette démo (aucun service d’email configuré).
      </p>
    </form>
  );
}

const ROLES = [
  { value: "professional", label: "Professionnel·le", desc: "J’offre mes compétences, je construis un portfolio vérifié, je peux aussi financer." },
  { value: "association", label: "Association", desc: "Je publie des besoins, je reçois des prestations et je valide les livrables." },
  { value: "company", label: "Entreprise", desc: "Je finance des missions et je découvre des talents engagés." },
] as const;

export function SignUpForm({ defaultRole }: { defaultRole?: string }) {
  const [state, action] = useActionState(signUpAction, initialState);
  const [role, setRole] = useState<string>(ROLES.some((r) => r.value === defaultRole) ? defaultRole! : "professional");
  const isOrg = role !== "professional";
  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <FormAlert state={state} />
      <fieldset className="field">
        <legend className="label mb-2">Type de compte (requis)</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {ROLES.map((r) => (
            <label key={r.value} className="choice !items-start !p-3 flex-col">
              <span className="flex items-center gap-2 font-semibold">
                <input type="radio" name="role" value={r.value} checked={role === r.value} onChange={() => setRole(r.value)} />
                {r.label}
              </span>
              <span className="text-[0.82rem] text-fg-2">{r.desc}</span>
            </label>
          ))}
        </div>
        <FieldError id="f-role-err" errors={state.fieldErrors?.role} />
      </fieldset>
      <Field
        name="name"
        label={isOrg ? "Votre nom (représentant·e)" : "Nom affiché"}
        autoComplete="name"
        required
        errors={state.fieldErrors?.name}
      />
      {isOrg ? (
        <Field
          name="orgName"
          label={role === "association" ? "Nom de l’association" : "Nom de l’entreprise"}
          required
          errors={state.fieldErrors?.orgName}
        />
      ) : null}
      <Field name="email" label="Email" type="email" autoComplete="email" required errors={state.fieldErrors?.email} />
      <Field
        name="password"
        label="Mot de passe"
        type="password"
        autoComplete="new-password"
        hint="12 caractères minimum. Un gestionnaire de mots de passe est bienvenu."
        required
        errors={state.fieldErrors?.password}
      />
      <div className="field">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="terms" className="mt-1 h-4 w-4 accent-[#dc2626]" aria-describedby="f-terms-err" />
          <span>
            J’accepte les <Link href="/legal" className="link">conditions d’utilisation et la politique de confidentialité</Link>{" "}
            (démo). Aucune communication marketing n’est envoyée.
          </span>
        </label>
        <FieldError id="f-terms-err" errors={state.fieldErrors?.terms} />
      </div>
      <SubmitButton pendingLabel="Création du compte…">Créer mon compte</SubmitButton>
    </form>
  );
}
