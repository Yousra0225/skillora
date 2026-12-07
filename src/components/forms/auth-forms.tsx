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
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        errors={state.fieldErrors?.password}
      />
      <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
      <p className="text-sm text-fg-2">
        Forgot your password? Email recovery is not available in this demo (no email service is configured).
      </p>
    </form>
  );
}

const ROLES = [
  { value: "professional", label: "Professional", desc: "I donate my skills, build a verified portfolio, and can also fund missions." },
  { value: "association", label: "Non-profit", desc: "I post needs, receive donated services and approve deliverables." },
  { value: "company", label: "Company", desc: "I fund missions and discover committed talent." },
] as const;

export function SignUpForm({ defaultRole }: { defaultRole?: string }) {
  const [state, action] = useActionState(signUpAction, initialState);
  const [role, setRole] = useState<string>(ROLES.some((r) => r.value === defaultRole) ? defaultRole! : "professional");
  const isOrg = role !== "professional";
  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <FormAlert state={state} />
      <fieldset className="field">
        <legend className="label mb-2">Account type (required)</legend>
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
        label={isOrg ? "Your name (representative)" : "Display name"}
        autoComplete="name"
        required
        errors={state.fieldErrors?.name}
      />
      {isOrg ? (
        <Field
          name="orgName"
          label={role === "association" ? "Non-profit name" : "Company name"}
          required
          errors={state.fieldErrors?.orgName}
        />
      ) : null}
      <Field name="email" label="Email" type="email" autoComplete="email" required errors={state.fieldErrors?.email} />
      <Field
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 12 characters. Using a password manager is encouraged."
        required
        errors={state.fieldErrors?.password}
      />
      <div className="field">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="terms" className="mt-1 h-4 w-4 accent-[#dc2626]" aria-describedby="f-terms-err" />
          <span>
            I accept the <Link href="/legal" className="link">terms of use and privacy policy</Link>{" "}
            (demo). No marketing emails are sent.
          </span>
        </label>
        <FieldError id="f-terms-err" errors={state.fieldErrors?.terms} />
      </div>
      <SubmitButton pendingLabel="Creating account…">Create my account</SubmitButton>
    </form>
  );
}
