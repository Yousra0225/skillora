"use client";

import { useActionState } from "react";
import { requestServiceAction } from "@/app/actions/services";
import { initialState } from "@/lib/result";
import { Field, FormAlert, SubmitButton } from "../form-bits";

export function RequestForm({ offerId }: { offerId: string }) {
  const [state, action] = useActionState(requestServiceAction, initialState);
  if (state.ok) return <FormAlert state={state} />;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormAlert state={state} />
      <input type="hidden" name="offerId" value={offerId} />
      <Field
        as="textarea"
        name="message"
        label="Votre besoin et son contexte"
        hint="Ce que vous attendez, pour qui, avec quels éléments disponibles (30 caractères minimum)."
        required
        errors={state.fieldErrors?.message}
      />
      <Field name="desiredDate" label="Date souhaitée" type="date" errors={state.fieldErrors?.desiredDate} />
      <SubmitButton pendingLabel="Envoi…">Demander cette prestation</SubmitButton>
    </form>
  );
}
