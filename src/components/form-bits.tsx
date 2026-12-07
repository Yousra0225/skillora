"use client";

import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/result";

export function SubmitButton({
  children,
  pendingLabel = "Sending…",
  className = "btn btn-primary",
  name,
  value,
}: {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-disabled={pending} name={name} value={value}>
      {pending ? pendingLabel : children}
    </button>
  );
}

export function FormAlert({ state }: { state: ActionState }) {
  if (!state.message) return <div role="status" aria-live="polite" className="sr-only" />;
  return (
    <div
      role={state.ok ? "status" : "alert"}
      aria-live="polite"
      className={`rounded-[4px] border border-line bg-surface px-4 py-3 text-[0.92rem] ${
        state.ok ? "border-l-[3px] border-l-success" : "border-l-[3px] border-l-accent"
      }`}
    >
      {state.message}
    </div>
  );
}

export function FieldError({ id, errors }: { id: string; errors?: string[] }) {
  if (!errors?.length) return null;
  return (
    <span id={id} className="field-error">
      {errors[0]}
    </span>
  );
}

/** Text input / textarea / select with label, hint and accessible error wiring. */
export function Field({
  name,
  label,
  hint,
  errors,
  as = "input",
  children,
  ...rest
}: {
  name: string;
  label: string;
  hint?: string;
  errors?: string[];
  as?: "input" | "textarea" | "select";
  children?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement> &
  React.SelectHTMLAttributes<HTMLSelectElement>) {
  const id = `f-${name}`;
  const describedBy = [hint ? `${id}-hint` : null, errors?.length ? `${id}-err` : null].filter(Boolean).join(" ") || undefined;
  const common = { id, name, "aria-invalid": errors?.length ? true : undefined, "aria-describedby": describedBy };
  return (
    <div className="field">
      <label htmlFor={id} className="label">
        {label}
        {rest.required ? <span className="text-fg-2"> (required)</span> : null}
      </label>
      {hint ? (
        <span id={`${id}-hint`} className="hint">
          {hint}
        </span>
      ) : null}
      {as === "textarea" ? (
        <textarea className="textarea" {...common} {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)} />
      ) : as === "select" ? (
        <select className="select" {...common} {...(rest as React.SelectHTMLAttributes<HTMLSelectElement>)}>
          {children}
        </select>
      ) : (
        <input className="input" {...common} {...(rest as React.InputHTMLAttributes<HTMLInputElement>)} />
      )}
      <FieldError id={`${id}-err`} errors={errors} />
    </div>
  );
}

/** Checkbox / radio group rendered as square chips inside a fieldset. */
export function ChoiceGroup({
  legend,
  name,
  type = "checkbox",
  options,
  defaultValue = [],
  errors,
  hint,
}: {
  legend: string;
  name: string;
  type?: "checkbox" | "radio";
  options: { value: string; label: string }[];
  defaultValue?: string[];
  errors?: string[];
  hint?: string;
}) {
  const id = `f-${name}`;
  return (
    <fieldset className="field" aria-describedby={errors?.length ? `${id}-err` : hint ? `${id}-hint` : undefined}>
      <legend className="label mb-1">{legend}</legend>
      {hint ? (
        <span id={`${id}-hint`} className="hint mb-1">
          {hint}
        </span>
      ) : null}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="choice">
            <input type={type} name={name} value={o.value} defaultChecked={defaultValue.includes(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
      <FieldError id={`${id}-err`} errors={errors} />
    </fieldset>
  );
}
