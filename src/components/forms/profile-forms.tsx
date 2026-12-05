"use client";

import { useActionState, useState } from "react";
import { saveOrganizationAction, saveProfileAction } from "@/app/actions/account";
import { initialState } from "@/lib/result";
import { CATEGORIES, CAUSES, LEVELS, SKILLS, type CategorySlug } from "@/lib/taxonomy";
import { ChoiceGroup, Field, FormAlert, SubmitButton } from "../form-bits";

const opts = (o: Record<string, string>) => Object.entries(o).map(([value, label]) => ({ value, label }));

export type ProfileDefaults = {
  title: string;
  bio: string;
  category: string | null;
  extraCategories: string[];
  skills: string[];
  causes: string[];
  languages: string;
  level: string | null;
  city: string | null;
  hoursPerWeek: number | null;
  portfolioUrl: string | null;
  linkedinUrl: string | null;
  isPublic: boolean;
  recruiterContactConsent: boolean;
};

export function ProfessionalProfileForm({
  d,
  limits,
  planName,
}: {
  d: ProfileDefaults;
  limits: { categories: number; skills: number };
  planName: string;
}) {
  const [state, action] = useActionState(saveProfileAction, initialState);
  const [category, setCategory] = useState<string>(d.category ?? "");
  const [extras, setExtras] = useState<string[]>(d.extraCategories);
  const e = state.fieldErrors ?? {};
  const active = [category, ...extras.filter((x) => x !== category)].filter(Boolean) as CategorySlug[];
  const skillOptions = active.flatMap((c) => opts(SKILLS[c]));

  return (
    <form action={action} className="flex flex-col gap-8" noValidate>
      <FormAlert state={state} />
      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-2">Identité professionnelle</legend>
        <Field name="title" label="Titre professionnel" defaultValue={d.title} placeholder="Ex. Développeuse front-end junior" required errors={e.title} />
        <Field as="textarea" name="bio" label="Biographie" defaultValue={d.bio} maxLength={1000} hint="1000 caractères maximum." errors={e.bio} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field as="select" name="level" label="Niveau" defaultValue={d.level ?? ""} required errors={e.level}>
            <option value="">Choisir…</option>
            {opts(LEVELS).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <Field name="languages" label="Langues" defaultValue={d.languages} placeholder="Français (natif), anglais (B2)" errors={e.languages} />
          <Field name="city" label="Ville" defaultValue={d.city ?? ""} errors={e.city} />
          <Field name="hoursPerWeek" label="Disponibilité (h/semaine)" type="number" min={1} max={40} defaultValue={d.hoursPerWeek ?? ""} errors={e.hoursPerWeek} />
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-2">Catégories et compétences (plan {planName} : {limits.categories} catégorie{limits.categories > 1 ? "s" : ""}, {limits.skills} compétences)</legend>
        <Field as="select" name="category" label="Catégorie principale" value={category} onChange={(ev) => setCategory(ev.currentTarget.value)} required errors={e.category}>
          <option value="">Choisir…</option>
          {opts(CATEGORIES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Field>
        {limits.categories > 1 ? (
          <fieldset className="field">
            <legend className="label mb-1">Catégories secondaires (jusqu’à {limits.categories - 1})</legend>
            <div className="flex flex-wrap gap-2">
              {opts(CATEGORIES).filter((o) => o.value !== category).map((o) => (
                <label key={o.value} className="choice">
                  <input
                    type="checkbox"
                    name="extraCategories"
                    value={o.value}
                    checked={extras.includes(o.value)}
                    onChange={(ev) => setExtras((x) => (ev.currentTarget.checked ? [...x, o.value] : x.filter((v) => v !== o.value)))}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </fieldset>
        ) : (
          <p className="hint">Le plan Premium permet jusqu’à 3 catégories métier.</p>
        )}
        {skillOptions.length ? (
          <ChoiceGroup key={active.join(",")} legend="Compétences" name="skills" options={skillOptions} defaultValue={d.skills} errors={e.skills} hint={`${limits.skills} maximum sur votre plan.`} />
        ) : <p className="hint">Choisissez une catégorie pour afficher les compétences.</p>}
        <ChoiceGroup legend="Causes préférées (5 maximum)" name="causes" options={opts(CAUSES)} defaultValue={d.causes} errors={e.causes} />
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-2">Liens et confidentialité</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="portfolioUrl" label="Portfolio" type="url" placeholder="https://" defaultValue={d.portfolioUrl ?? ""} errors={e.portfolioUrl} />
          <Field name="linkedinUrl" label="LinkedIn" type="url" placeholder="https://" defaultValue={d.linkedinUrl ?? ""} errors={e.linkedinUrl} />
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="isPublic" defaultChecked={d.isPublic} className="mt-1 h-4 w-4 accent-[#dc2626]" />
          Profil public (annuaire des talents et page de portfolio). Email et téléphone ne sont jamais publiés.
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="recruiterContactConsent" defaultChecked={d.recruiterContactConsent} className="mt-1 h-4 w-4 accent-[#dc2626]" />
          J’accepte d’être contacté·e par des entreprises (consentement retirable à tout moment).
        </label>
      </fieldset>
      <div><SubmitButton pendingLabel="Enregistrement…">Enregistrer le profil</SubmitButton></div>
    </form>
  );
}

export type OrgDefaults = {
  type: "association" | "company";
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

export function OrganizationForm({ d }: { d: OrgDefaults }) {
  const [state, action] = useActionState(saveOrganizationAction, initialState);
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      <FormAlert state={state} />
      <Field name="name" label={d.type === "association" ? "Nom de l’association" : "Nom de l’entreprise"} defaultValue={d.name} required errors={e.name} />
      <Field as="textarea" name="description" label="Description publique" defaultValue={d.description} maxLength={2000} errors={e.description} />
      <div className="grid gap-4 sm:grid-cols-2">
        {d.type === "company" ? <Field name="sector" label="Secteur d’activité" defaultValue={d.sector ?? ""} errors={e.sector} /> : null}
        <Field name="city" label="Ville" defaultValue={d.city ?? ""} errors={e.city} />
        <Field name="website" label="Site internet" type="url" placeholder="https://" defaultValue={d.website ?? ""} errors={e.website} />
        <Field name="legalId" label={d.type === "association" ? "Identifiant légal (RNA/SIREN)" : "SIREN"} hint="Privé : jamais affiché publiquement." defaultValue={d.legalId ?? ""} errors={e.legalId} />
        <Field name="representativeTitle" label="Votre fonction" defaultValue={d.representativeTitle ?? ""} errors={e.representativeTitle} />
        <Field name="contactEmail" label="Email de contact (privé)" type="email" defaultValue={d.contactEmail ?? ""} errors={e.contactEmail} />
      </div>
      <ChoiceGroup legend={d.type === "association" ? "Causes" : "Causes soutenues"} name="causes" options={opts(CAUSES)} defaultValue={d.causes} errors={e.causes} />
      <div><SubmitButton pendingLabel="Enregistrement…">Enregistrer</SubmitButton></div>
    </form>
  );
}
