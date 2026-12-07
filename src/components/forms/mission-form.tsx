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
        <legend className="eyebrow mb-2">01 — Type of need</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {[
            { v: "skill_donation", t: "Skill donation", d: "Free, usually short. Applications open as soon as it is published." },
            { v: "paid", t: "Paid mission to fund", d: "Published as a fundraiser. Applications stay locked until 100% of the budget is raised." },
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
            <Field name="budgetEuros" label="Budget (€)" inputMode="decimal" hint="Between €50 and €50,000. Locked once funded." required errors={e.budgetEuros} />
            <Field name="fundingDeadline" label="Funding deadline" type="date" required errors={e.fundingDeadline} />
          </div>
        ) : null}
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-2">02 — Description</legend>
        <Field name="title" label="Title" required maxLength={100} errors={e.title} />
        <Field name="summary" label="Summary" hint="Shown on catalogue cards (20 to 280 characters)." required maxLength={280} errors={e.summary} />
        <Field as="textarea" name="context" label="Context" hint="Your non-profit, the problem, the beneficiaries (no identifying data)." required errors={e.context} />
        <Field as="textarea" name="deliverables" label="Expected deliverables" required errors={e.deliverables} />
        <Field as="textarea" name="successCriteria" label="Success criteria" errors={e.successCriteria} />
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-2">03 — Skills and cause</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field as="select" name="category" label="Professional category" required value={category} onChange={(ev) => setCategory(ev.currentTarget.value as CategorySlug)} errors={e.category}>
            <option value="">Choose…</option>
            {opts(CATEGORIES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <Field as="select" name="cause" label="Cause" required defaultValue="" errors={e.cause}>
            <option value="">Choose…</option>
            {opts(CAUSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
        </div>
        {category ? (
          <ChoiceGroup key={category} legend="Required skills" name="skills" options={opts(SKILLS[category])} errors={e.skills} />
        ) : (
          <p className="hint">Choose a category to show its skills.</p>
        )}
        <Field as="select" name="level" label="Desired level" required defaultValue="" errors={e.level}>
          <option value="">Choose…</option>
          {opts(LEVELS).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Field>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="eyebrow mb-2">04 — Logistics</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field name="estimatedHours" label="Estimated workload (hours)" type="number" min={1} max={500} required errors={e.estimatedHours} />
          <Field name="durationWeeks" label="Duration (weeks)" type="number" min={1} max={52} required errors={e.durationWeeks} />
          <Field as="select" name="locationMode" label="Work mode" required defaultValue="remote" errors={e.locationMode}>
            {opts(LOCATION_MODES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </Field>
          <Field name="city" label="City" errors={e.city} />
          <Field name="applicationDeadline" label="Application deadline" type="date" errors={e.applicationDeadline} />
        </div>
      </fieldset>

      <div className="flex flex-wrap gap-3 border-t border-line pt-6">
        {verified ? (
          <SubmitButton name="intent" value="publish" pendingLabel="Publishing…">Publish</SubmitButton>
        ) : null}
        <SubmitButton name="intent" value="draft" className="btn btn-outline" pendingLabel="Saving…">Save as draft</SubmitButton>
        {!verified ? <p className="hint w-full">You will be able to publish once your non-profit is verified.</p> : null}
      </div>
    </form>
  );
}
