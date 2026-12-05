"use client";

import { useActionState, useState } from "react";
import { createMissionAction } from "@/app/actions/missions";
import { initialState } from "@/lib/result";
import { CATEGORIES, CAUSES, LEVELS, LOCATION_MODES, SKILLS, type CategorySlug } from "@/lib/taxonomy";
import { ChoiceGroup, Field, FormAlert, SubmitButton } from "../form-bits";

const opts = (o: Record<string, string>) => Object.entries(o).map(([value, label]) => ({ value, label }));

export function MissionForm({ verified }: { verified: boolean }) {
  const [state, action] = useActionState(createMissionAction, initialState);
  const [category, setCategory] = useState<CategorySlug | "">("");
  const [type, setType] = useState<"skill_donation" | "paid">("skill_donation");
  const e = state.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-8" noValidate>
      <FormAlert state={state} />

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-2">01 — Type de besoin</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { v: "skill_donation", t: "Don de compétences", d: "Gratuit, généralement court. Candidatures ouvertes dès la publication." },
            { v: "paid", t: "Mission rémunérée à financer", d: "Publiée en collecte. Candidatures verrouillées jusqu’à 100 % du budget." },
          ].map((o) => (
            <label key={o.v} className="choice !items-start flex-col !p-3">
              <span className="flex items-center gap-2 font-semibold">
                <input type="radio" name="type" value={o.v} checked={type === o.v} onChange={() => setType(o.v as typeof type)} />
                {o.t}
              </span>
              <span className="text-[0.82rem] text-fg-2">{o.d}</span>
            </label>
          ))}
        </div>
        {type === "paid" ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="budgetEuros" label="Budget (€)" inputMode="decimal" hint="Entre 50 € et 50 000 €. Verrouillé après financement." required errors={e.budgetEuros} />
            <Field name="fundingDeadline" label="Date limite de collecte" type="date" required errors={e.fundingDeadline} />
          </div>
        ) : null}
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-2">02 — Description</legend>
        <Field name="title" label="Titre" required maxLength={100} errors={e.title} />
        <Field name="summary" label="Résumé" hint="Affiché sur les cartes du catalogue (20 à 280 caractères)." required maxLength={280} errors={e.summary} />
        <Field as="textarea" name="context" label="Contexte" hint="Votre association, le problème, les bénéficiaires (sans données identifiantes)." required errors={e.context} />
        <Field as="textarea" name="deliverables" label="Livrables attendus" required errors={e.deliverables} />
        <Field as="textarea" name="successCriteria" label="Critères de réussite" errors={e.successCriteria} />
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-2">03 — Compétences et cause</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field as="select" name="category" label="Catégorie métier" required value={category} onChange={(ev) => setCategory(ev.currentTarget.value as CategorySlug)} errors={e.category}>
            <option value="">Choisir…</option>
            {opts(CATEGORIES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <Field as="select" name="cause" label="Cause" required defaultValue="" errors={e.cause}>
            <option value="">Choisir…</option>
            {opts(CAUSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
        </div>
        {category ? (
          <ChoiceGroup key={category} legend="Compétences requises" name="skills" options={opts(SKILLS[category])} errors={e.skills} />
        ) : (
          <p className="hint">Choisissez une catégorie pour afficher les compétences.</p>
        )}
        <Field as="select" name="level" label="Niveau souhaité" required defaultValue="" errors={e.level}>
          <option value="">Choisir…</option>
          {opts(LEVELS).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Field>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-2">04 — Modalités</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="estimatedHours" label="Charge estimée (heures)" type="number" min={1} max={500} required errors={e.estimatedHours} />
          <Field name="durationWeeks" label="Durée (semaines)" type="number" min={1} max={52} required errors={e.durationWeeks} />
          <Field as="select" name="locationMode" label="Modalité" required defaultValue="remote" errors={e.locationMode}>
            {opts(LOCATION_MODES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <Field name="city" label="Ville" errors={e.city} />
          <Field name="applicationDeadline" label="Date limite de candidature" type="date" errors={e.applicationDeadline} />
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3 border-t border-line pt-6">
        {verified ? (
          <SubmitButton name="intent" value="publish" pendingLabel="Publication…">Publier</SubmitButton>
        ) : null}
        <SubmitButton name="intent" value="draft" className="btn btn-outline" pendingLabel="Enregistrement…">Enregistrer en brouillon</SubmitButton>
        {!verified ? <p className="hint w-full">La publication sera possible une fois votre association vérifiée.</p> : null}
      </div>
    </form>
  );
}
