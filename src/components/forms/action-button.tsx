"use client";

import { useState, useTransition } from "react";
import type { ActionState } from "@/lib/result";
import { FormAlert } from "../form-bits";

/**
 * Runs a bound server action with double-click protection, an optional
 * confirmation step for destructive or irreversible actions, and an aria-live result.
 */
export function ActionButton({
  action,
  label,
  pendingLabel = "Patientez…",
  confirm,
  className = "btn btn-primary btn-sm",
}: {
  action: () => Promise<ActionState | void>;
  label: string;
  pendingLabel?: string;
  confirm?: string;
  className?: string;
}) {
  const [pending, start] = useTransition();
  const [asking, setAsking] = useState(false);
  const [state, setState] = useState<ActionState>({ ok: false });

  const run = () =>
    start(async () => {
      setAsking(false);
      const r = await action();
      if (r) setState(r);
    });

  return (
    <div className="flex flex-col items-start gap-2">
      {asking ? (
        <div role="group" aria-label="Confirmation" className="flex flex-wrap items-center gap-2">
          <span className="text-sm">{confirm}</span>
          <button type="button" className={className} onClick={run} disabled={pending} autoFocus>
            Confirmer
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAsking(false)}>
            Annuler
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={className}
          disabled={pending}
          aria-disabled={pending}
          onClick={() => (confirm ? setAsking(true) : run())}
        >
          {pending ? pendingLabel : label}
        </button>
      )}
      {state.message ? <FormAlert state={state} /> : null}
    </div>
  );
}
