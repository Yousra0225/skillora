export function StatGrid({ items }: { items: { label: string; value: string | number; hint?: string }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[4px] border border-line bg-line md:grid-cols-3">
      {items.map((s) => (
        <div key={s.label} className="bg-bg p-4 sm:p-5">
          <dt className="eyebrow">{s.label}</dt>
          <dd className="num mt-2 text-2xl font-semibold sm:text-3xl">{s.value}</dd>
          {s.hint ? <dd className="mt-1 text-xs text-fg-2">{s.hint}</dd> : null}
        </div>
      ))}
    </dl>
  );
}
