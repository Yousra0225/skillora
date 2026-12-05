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
      <Field name="url" label={`Lien du livrable (version ${version})`} type="url" placeholder="https://" hint="Lien HTTPS vers le fichier ou le dossier partagé. Aucun fichier n’est téléversé sur la plateforme." required errors={state.fieldErrors?.url} />
      <Field as="textarea" name="note" label="Commentaire" hint="Ce qui a été fait, ce qui reste à savoir." errors={state.fieldErrors?.note} />
      <SubmitButton pendingLabel="Dépôt…">Déposer le livrable</SubmitButton>
    </form>
  );
}

export function RevisionForm({ collaborationId }: { collaborationId: string }) {
  const [state, action] = useActionState(requestRevisionAction, initialState);
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormAlert state={state} />
      <input type="hidden" name="collaborationId" value={collaborationId} />
      <Field as="textarea" name="feedback" label="Correction demandée" hint="Motivez précisément ce qui doit changer (10 caractères minimum)." required errors={state.fieldErrors?.feedback} />
      <SubmitButton className="btn btn-outline" pendingLabel="Envoi…">Demander une correction</SubmitButton>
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
        label="Texte de la recommandation"
        hint="Brouillon factuel généré à partir de la collaboration. Remplacez le passage entre crochets par votre propre appréciation : rien n’est publié sans votre approbation."
        defaultValue={draft}
        rows={6}
        errors={state.fieldErrors?.text}
      />
      <div className="flex flex-wrap gap-3">
        <SubmitButton name="decision" value="approve" pendingLabel="Publication…">Approuver et publier</SubmitButton>
        <SubmitButton name="decision" value="decline" className="btn btn-ghost" pendingLabel="…">Ne pas recommander</SubmitButton>
      </div>
    </form>
  );
}
