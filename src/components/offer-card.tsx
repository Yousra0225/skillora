import Link from "next/link";
import { CalendarClock, Clock } from "lucide-react";
import type { CatalogOffer } from "@/server/queries";
import { CATEGORIES } from "@/lib/taxonomy";

export function OfferCard({ o }: { o: CatalogOffer }) {
  const free = Math.max(0, o.capacity - o.reserved);
  return (
    <article className="card flex h-full flex-col p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="eyebrow">{CATEGORIES[o.category as keyof typeof CATEGORIES] ?? o.category}</span>
        <span className="num text-sm font-semibold text-fg">0 €</span>
      </div>
      <h3 className="mt-3 text-lg leading-snug">
        <Link href={`/prestations/${o.id}`} className="after:absolute after:inset-0 hover:underline underline-offset-4 decoration-accent">
          {o.title}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-fg-2">
        par {o.professionalName}
        {o.professionalTitle ? ` · ${o.professionalTitle}` : ""}
      </p>
      <p className="mt-3 line-clamp-3 text-[0.94rem] text-fg/90">{o.description}</p>
      <dl className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t border-line pt-3 text-sm text-fg-2">
        <dt className="sr-only">Charge</dt>
        <dd className="num inline-flex items-center gap-1">
          <Clock size={13} aria-hidden="true" /> {o.estimatedHours} h
        </dd>
        <dt className="sr-only">Délai</dt>
        <dd className="num inline-flex items-center gap-1">
          <CalendarClock size={13} aria-hidden="true" /> {o.deliveryDays} j
        </dd>
        <dt className="sr-only">Créneaux libres</dt>
        <dd className={`num ml-auto ${free === 0 ? "text-warning" : ""}`}>
          {free === 0 ? "Complet" : `${free}/${o.capacity} créneau${o.capacity > 1 ? "x" : ""} libre${free > 1 ? "s" : ""}`}
        </dd>
      </dl>
    </article>
  );
}
