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
        hint="What you offer and your relevant experience (at least 30 characters)."
        required
        errors={state.fieldErrors?.message}
      />
      <Field name="availability" label="Availability" placeholder="e.g. 5 h/week, starting 12 January" required errors={state.fieldErrors?.availability} />
      <Field name="portfolioUrl" label="Link to past work" type="url" placeholder="https://" errors={state.fieldErrors?.portfolioUrl} />
      <div className="field">
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="acceptTerms" className="mt-1 h-4 w-4 accent-[#dc2626]" aria-describedby="f-acceptTerms-err" />
          I have read the expected deliverables and accept the mission terms.
        </label>
        <FieldError id="f-acceptTerms-err" errors={state.fieldErrors?.acceptTerms} />
      </div>
      <SubmitButton pendingLabel="Sending…">Send my application</SubmitButton>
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
  const fmt = (v: number) => v.toLocaleString("en-IE", { style: "currency", currency: "EUR" });

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <p className="notice">
        <strong>{SIMULATION_NOTICE}.</strong> No payment method is requested and no money is collected.
      </p>
      <FormAlert state={state} />
      <input type="hidden" name="missionId" value={missionId} />
      <input type="hidden" name="idempotencyKey" value={key} />
      <Field
        name="amountEuros"
        label="Amount allocated to the mission (€)"
        inputMode="decimal"
        value={amount}
        onChange={(e) => setAmount(e.currentTarget.value)}
        hint={`Left to fund: ${fmt(remaining)}. The amount cannot exceed what is left.`}
        required
        errors={state.fieldErrors?.amountEuros}
      />
      <div className="flex flex-wrap gap-2">
        {[0.25, 0.5, 1].map((p) => {
          const v = Math.max(1, Math.round(remaining * p));
          return (
            <button key={p} type="button" className="btn btn-outline btn-sm" onClick={() => setAmount(String(p === 1 ? remaining : v))}>
              {p === 1 ? `Complete (${fmt(remaining)})` : fmt(v)}
            </button>
          );
        })}
      </div>
      <dl className="num grid grid-cols-2 gap-1 border-t border-line pt-3 text-sm">
        <dt className="text-fg-2">Allocated to the mission</dt>
        <dd className="text-right">{fmt(Number.isFinite(n) && n > 0 ? n : 0)}</dd>
        <dt className="text-fg-2">Coordination fee ({feeBps / 100}%)</dt>
        <dd className="text-right">{fmt(fee)}</dd>
      </dl>
      {allowAnonymous ? (
        <label className="flex items-center gap-3 text-sm">
          <input type="checkbox" name="isAnonymous" className="h-4 w-4 accent-[#dc2626]" />
          Appear as “Anonymous donor” in the public history
        </label>
      ) : null}
      <SubmitButton pendingLabel="Simulating…">Simulate funding</SubmitButton>
      <p className="text-xs text-fg-2">No tax benefit is guaranteed. Only confirmed funding counts.</p>
    </form>
  );
}
