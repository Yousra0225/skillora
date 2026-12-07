"use client";

import { useActionState, useState } from "react";
import { createOfferAction, decideRequestAction } from "@/app/actions/services";
import { initialState } from "@/lib/result";
import { CATEGORIES, CAUSES, LOCATION_MODES, SKILLS, type CategorySlug } from "@/lib/taxonomy";
import { ChoiceGroup, Field, FormAlert, SubmitButton } from "../form-bits";

const opts = (o: Record<string, string>) => Object.entries(o).map(([value, label]) => ({ value, label }));

export function OfferForm({ categories }: { categories: CategorySlug[] }) {
  const [state, action] = useActionState(createOfferAction, initialState);
  const [category, setCategory] = useState<CategorySlug | "">(categories.length === 1 ? categories[0] : "");
  const e = state.fieldErrors ?? {};
  return (
    <form action={action} className="flex flex-col gap-6" noValidate>
      <FormAlert state={state} />
      <p className="notice">Price fixed at <strong>€0</strong>: all donated services are free.</p>
      <Field name="title" label="Title" maxLength={100} required errors={e.title} />
      <Field as="textarea" name="description" label="Description" hint="50 to 5000 characters." required errors={e.description} />
      <Field as="textarea" name="deliverables" label="Explicit deliverables" required errors={e.deliverables} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field as="textarea" name="exclusions" label="Exclusions (out of scope)" errors={e.exclusions} />
        <Field as="textarea" name="prerequisites" label="Prerequisites for the non-profit" errors={e.prerequisites} />
      </div>
      <Field as="select" name="category" label="Category" value={category} onChange={(ev) => setCategory(ev.currentTarget.value as CategorySlug)} hint="Limited to your profile categories." required errors={e.category}>
        <option value="">Choose…</option>
        {categories.map((c) => <option key={c} value={c}>{CATEGORIES[c]}</option>)}
      </Field>
      {category ? <ChoiceGroup key={category} legend="Skills" name="skills" options={opts(SKILLS[category])} errors={e.skills} /> : null}
      <ChoiceGroup legend="Preferred causes" name="causes" options={opts(CAUSES)} errors={e.causes} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="estimatedHours" label="Workload (hours)" type="number" min={1} max={200} required errors={e.estimatedHours} />
        <Field name="deliveryDays" label="Delivery time (days)" type="number" min={1} max={120} required errors={e.deliveryDays} />
        <Field name="capacity" label="Concurrent slots" type="number" min={1} max={20} defaultValue={1} required errors={e.capacity} />
        <Field as="select" name="locationMode" label="Work mode" defaultValue="remote" required errors={e.locationMode}>
          {opts(LOCATION_MODES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </Field>
      </div>
      <div className="flex flex-wrap gap-3 border-t border-line pt-6">
        <SubmitButton name="intent" value="publish" pendingLabel="Publishing…">Publish</SubmitButton>
        <SubmitButton name="intent" value="draft" className="btn btn-outline" pendingLabel="Saving…">Save as draft</SubmitButton>
      </div>
    </form>
  );
}

export function RequestDecisionForm({ requestId }: { requestId: string }) {
  const [state, action] = useActionState(decideRequestAction, initialState);
  if (state.ok) return <FormAlert state={state} />;
  return (
    <form action={action} className="flex flex-col gap-3" noValidate>
      <FormAlert state={state} />
      <input type="hidden" name="requestId" value={requestId} />
      <Field as="textarea" name="response" label="Message (optional)" rows={3} errors={state.fieldErrors?.response} />
      <div className="flex flex-wrap gap-3">
        <SubmitButton name="decision" value="accept" pendingLabel="Accepting…">Accept and start</SubmitButton>
        <SubmitButton name="decision" value="decline" className="btn btn-danger" pendingLabel="…">Decline</SubmitButton>
      </div>
    </form>
  );
}
