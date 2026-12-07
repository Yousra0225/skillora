"use client";

import { useActionState } from "react";
import { Check, Minus } from "lucide-react";
import { changePlanAction } from "@/app/actions/account";
import { initialState } from "@/lib/result";
import type { Plan } from "@/lib/plans";
import { FormAlert, SubmitButton } from "../form-bits";

const price = (c: number) => (c === 0 ? "€0" : `€${(c / 100).toLocaleString("en-IE", { minimumFractionDigits: 2 })}`);

/** Plan comparison; when `currentPlanId` is set, each card offers a simulated switch. */
export function PlanGrid({ plans, currentPlanId, canChange }: { plans: readonly Plan[]; currentPlanId?: string; canChange: boolean }) {
  const [state, action] = useActionState(changePlanAction, initialState);
  return (
    <div className="flex flex-col gap-4">
      <FormAlert state={state} />
      <div className={`grid gap-4 ${plans.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
        {plans.map((p) => {
          const current = p.id === currentPlanId;
          return (
            <section key={p.id} className={`panel flex flex-col p-6 ${current ? "border-fg" : ""}`} aria-labelledby={`plan-${p.id}`}>
              <div className="flex items-center justify-between">
                <h3 id={`plan-${p.id}`} className="text-xl">{p.name}</h3>
                {current ? <span className="status text-success"><span aria-hidden="true">●</span>Current plan</span> : null}
              </div>
              <p className="num mt-4 text-4xl font-semibold tracking-tight">
                {price(p.monthlyCents)}
                <span className="text-base font-normal text-fg-2"> / month</span>
              </p>
              {p.audience === "company" ? (
                <p className="num mt-1 text-sm text-fg-2">Coordination fee: {p.feeBps / 100}%</p>
              ) : null}
              <ul className="mt-6 flex flex-1 flex-col gap-2 text-sm">
                {p.features.map((f) => (
                  <li key={f.label} className={`flex gap-2 ${f.included ? "" : "text-fg-2"}`}>
                    {f.included ? (
                      <Check size={16} className="mt-0.5 shrink-0 text-success" aria-label="Included" />
                    ) : (
                      <Minus size={16} className="mt-0.5 shrink-0" aria-label="Not included" />
                    )}
                    <span>
                      {f.label}
                      {f.status === "planned" ? <span className="ml-1 text-xs text-warning">(coming soon, not available in the demo)</span> : null}
                    </span>
                  </li>
                ))}
              </ul>
              {canChange && !current ? (
                <form action={action} className="mt-6">
                  <input type="hidden" name="plan" value={p.id} />
                  <SubmitButton className="btn btn-outline w-full" pendingLabel="Activating…">
                    Activate {p.name} (simulation)
                  </SubmitButton>
                </form>
              ) : null}
            </section>
          );
        })}
      </div>
    </div>
  );
}
