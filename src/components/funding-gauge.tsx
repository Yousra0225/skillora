import { eur } from "@/lib/format";

export function FundingGauge({ funded, budget, compact = false }: { funded: number; budget: number; compact?: boolean }) {
  const pct = budget > 0 ? Math.min(100, Math.floor((funded / budget) * 100)) : 0;
  const remaining = Math.max(0, budget - funded);
  return (
    <div>
      <div className={`flex items-baseline justify-between gap-2 ${compact ? "text-sm" : ""}`}>
        <span className="num">
          <strong className="text-fg">{eur(funded)}</strong>
          <span className="text-fg-2"> / {eur(budget)}</span>
        </span>
        <span className="num text-sm text-fg-2">{pct} %</span>
      </div>
      <div
        className="gauge mt-2"
        role="progressbar"
        aria-label="Funding progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={`${eur(funded)} raised of ${eur(budget)}, ${eur(remaining)} remaining`}
      >
        <span style={{ width: `${pct}%` }} />
      </div>
      {!compact && remaining > 0 ? <p className="num mt-1.5 text-sm text-fg-2">Left to fund: {eur(remaining)}</p> : null}
    </div>
  );
}
