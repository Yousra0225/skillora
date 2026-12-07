"use client";

import { useActionState } from "react";
import { requestRevisionAction, submitDeliverableAction } from "@/app/actions/missions";
import { decideRecommendationAction } from "@/app/actions/account";
import { initialState } from "@/lib/result";
import { Field, FormAlert, SubmitButton } from "../form-bits";

export function DeliverableForm({ collaborationId, version }: { collaborationId: string; version: number }) {
  const [state, action] = useActionState(submitDeliverableAction, initialState);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormAlert state={state} />
      <input type="hidden" name="collaborationId" value={collaborationId} />
      <Field name="url" label={`Deliverable link (version ${version})`} type="url" placeholder="https://" hint="HTTPS link to the shared file or folder. No files are uploaded to the platform." required errors={state.fieldErrors?.url} />
      <Field as="textarea" name="note" label="Comment" hint="What was done and anything else worth knowing." errors={state.fieldErrors?.note} />
      <SubmitButton pendingLabel="Submitting…">Submit deliverable</SubmitButton>
    </form>
  );
}

export function RevisionForm({ collaborationId }: { collaborationId: string }) {
  const [state, action] = useActionState(requestRevisionAction, initialState);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormAlert state={state} />
      <input type="hidden" name="collaborationId" value={collaborationId} />
      <Field as="textarea" name="feedback" label="Requested revision" hint="Explain precisely what needs to change (at least 10 characters)." required errors={state.fieldErrors?.feedback} />
      <SubmitButton className="btn btn-outline" pendingLabel="Sending…">Request a revision</SubmitButton>
    </form>
  );
}

export function RecommendationForm({ recommendationId, draft }: { recommendationId: string; draft: string }) {
  const [state, action] = useActionState(decideRecommendationAction, initialState);
  if (state.ok) return <FormAlert state={state} />;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormAlert state={state} />
      <input type="hidden" name="recommendationId" value={recommendationId} />
      <Field
        as="textarea"
        name="text"
        label="Recommendation text"
        hint="Factual draft generated from the collaboration. Replace the bracketed passage with your own assessment: nothing is published without your approval."
        defaultValue={draft}
        rows={6}
        errors={state.fieldErrors?.text}
      />
      <div className="flex flex-wrap gap-3">
        <SubmitButton name="decision" value="approve" pendingLabel="Publishing…">Approve and publish</SubmitButton>
        <SubmitButton name="decision" value="decline" className="btn btn-ghost" pendingLabel="…">Don’t recommend</SubmitButton>
      </div>
    </form>
  );
}
