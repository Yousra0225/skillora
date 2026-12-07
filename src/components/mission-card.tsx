import Link from "next/link";
import { Clock, MapPin } from "lucide-react";
import type { CatalogMission } from "@/server/queries";
import { CATEGORIES, CAUSES, LOCATION_MODES } from "@/lib/taxonomy";
import { KindStatus, Status } from "./ui/status";
import { FundingGauge } from "./funding-gauge";

export function MissionCard({ m, headingLevel = 3 }: { m: CatalogMission; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const location = LOCATION_MODES[m.locationMode as keyof typeof LOCATION_MODES] ?? m.locationMode;
  return (
    <article className="card flex h-full flex-col p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <KindStatus type={m.type} fundingStatus={m.fundingStatus} />
        {m.lifecycle === "assigned" ? <Status tone="blue">Filled</Status> : null}
        {m.lifecycle === "completed" ? <Status tone="neutral">Completed</Status> : null}
      </div>
      <H className="mt-4 text-lg leading-snug">
        <Link href={`/missions/${m.id}`} className="after:absolute after:inset-0 hover:underline underline-offset-4 decoration-accent">
          {m.title}
        </Link>
      </H>
      <p className="mt-1 text-sm text-fg-2">{m.associationName}</p>
      <p className="mt-3 line-clamp-3 text-[0.94rem] text-fg/90">{m.summary}</p>
      <dl className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-sm text-fg-2">
        <dt className="sr-only">Category</dt>
        <dd className="w-full text-fg">{CATEGORIES[m.category as keyof typeof CATEGORIES] ?? m.category}</dd>
        <dt className="sr-only">Cause</dt>
        <dd>{CAUSES[m.cause as keyof typeof CAUSES] ?? m.cause}</dd>
        <dt className="sr-only">Workload</dt>
        <dd className="num inline-flex items-center gap-1">
          <Clock size={13} aria-hidden="true" /> {m.estimatedHours} h
        </dd>
        <dt className="sr-only">Work mode</dt>
        <dd className="inline-flex items-center gap-1">
          <MapPin size={13} aria-hidden="true" /> {location}
          {m.city ? ` · ${m.city}` : ""}
        </dd>
      </dl>
      {m.type === "paid" && m.budgetCents ? (
        <div className="mt-auto pt-4">
          <FundingGauge funded={m.fundedCents} budget={m.budgetCents} compact />
        </div>
      ) : null}
    </article>
  );
}
