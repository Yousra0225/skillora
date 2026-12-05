"use client";

import { useActionState, useState } from "react";
import { applyAction, fundAction } from "@/app/actions/missions";
import { initialState, type ActionState } from "@/lib/result";
import { SIMULATION_NOTICE } from "@/lib/brand";
import { Field, FieldError, FormAlert, SubmitButton } from "../form-bits";

export function ApplyForm({ missionId }: { missionId: string }) {
  const [state, action] = useActionState(applyAction, initialState);
  if (state.ok) return <FormAlert state={state} />;
  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <FormAlert state={state} />
      <input type="hidden" name="missionId" value={missionId} />
      <Field
        as="textarea"
        name="message"
        label="Motivation"
        hint="Ce que vous proposez, votre expérience utile (30 caractères minimum)."
        required
        errors={state.fieldErrors?.message}
      />
      <Field name="availability" label="Disponibilité" placeholder="Ex. 5 h/semaine, à partir du 12 janvier" required errors={state.fieldErrors?.availability} />
      <Field name="portfolioUrl" label="Lien vers une réalisation" type="url" placeholder="https://" errors={state.fieldErrors?.portfolioUrl} />
      <div className="field">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="acceptTerms" className="mt-1 h-4 w-4 accent-[#dc2626]" aria-describedby="f-acceptTerms-err" />
          J’ai lu les livrables attendus et j’accepte les conditions de la mission.
        </label>
        <FieldError id="f-acceptTerms-err" errors={state.fieldErrors?.acceptTerms} />
      </div>
      <SubmitButton pendingLabel="Envoi…">Envoyer ma candidature</SubmitButton>
    </form>
  );
}

export function FundForm({
  missionId,
  remainingCents,
  allowAnonymous,
  feeBps,
}: {
  missionId: string;
  remainingCents: number;
  allowAnonymous: boolean;
  feeBps: number;
}) {
  // One idempotency key per intent: a double submit or network retry is not counted twice.
  const [key, setKey] = useState(() => crypto.randomUUID());
  const [amount, setAmount] = useState("");
  const [state, action] = useActionState(async (prev: ActionState, fd: FormData) => {
    const r = await fundAction(prev, fd);
    if (r.ok) {
      setKey(crypto.randomUUID());
      setAmount("");
    }
    return r;
  }, initialState);
  const remaining = remainingCents / 100;
  const n = Number(amount.replace(",", "."));
  const fee = Number.isFinite(n) && n > 0 ? Math.round(n * feeBps) / 10000 : 0;
  const fmt = (v: number) => v.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <p className="notice">
        <strong>{SIMULATION_NOTICE}.</strong> Aucun moyen de paiement n’est demandé, aucun argent n’est collecté.
      </p>
      <FormAlert state={state} />
      <input type="hidden" name="missionId" value={missionId} />
      <input type="hidden" name="idempotencyKey" value={key} />
      <Field
        name="amountEuros"
        label="Montant affecté à la mission (€)"
        inputMode="decimal"
        value={amount}
        onChange={(e) => setAmount(e.currentTarget.value)}
        hint={`Reste à financer : ${fmt(remaining)}. Le montant ne peut pas dépasser ce reste.`}
        required
        errors={state.fieldErrors?.amountEuros}
      />
      <div className="flex flex-wrap gap-2">
        {[0.25, 0.5, 1].map((p) => {
          const v = Math.max(1, Math.round(remaining * p));
          return (
            <button key={p} type="button" className="btn btn-outline btn-sm" onClick={() => setAmount(String(p === 1 ? remaining : v))}>
              {p === 1 ? `Compléter (${fmt(remaining)})` : fmt(v)}
            </button>
          );
        })}
      </div>
      <dl className="num grid grid-cols-2 gap-1 border-t border-line pt-3 text-sm">
        <dt className="text-fg-2">Affecté à la mission</dt>
        <dd className="text-right">{fmt(Number.isFinite(n) && n > 0 ? n : 0)}</dd>
        <dt className="text-fg-2">Frais de coordination ({feeBps / 100} %)</dt>
        <dd className="text-right">{fmt(fee)}</dd>
      </dl>
      {allowAnonymous ? (
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" name="isAnonymous" className="h-4 w-4 accent-[#dc2626]" />
          Apparaître comme « Donateur anonyme » dans l’historique public
        </label>
      ) : null}
      <SubmitButton pendingLabel="Simulation en cours…">Simuler le financement</SubmitButton>
      <p className="text-xs text-fg-2">Aucun avantage fiscal n’est garanti. Seuls les financements confirmés comptent.</p>
    </form>
  );
}
