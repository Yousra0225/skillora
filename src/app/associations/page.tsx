import type { Metadata } from "next";
import Link from "next/link";
import { CAUSES } from "@/lib/taxonomy";
import { listAssociations } from "@/server/queries";
import { getCurrentUser } from "@/lib/session";
import { Gate } from "@/components/gate";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { VerificationStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "Associations" };

export default async function AssociationsPage() {
  if (!(await getCurrentUser())) {
    const preview = await listAssociations(3);
    return (
      <Gate
        index="Associations"
        title="Des associations qui avancent avec vos compétences"
        intro="Éducation, santé, environnement, inclusion… Les associations inscrites publient leurs besoins et valident chaque réalisation."
        points={["Profils, causes et besoins ouverts", "Réalisations validées et financeurs", "Accès complet après inscription"]}
        image="/images/benevoles.jpg"
        imageAlt="Bénévoles d’une association en action"
        next="/associations"
      >
        <h2 className="eyebrow mb-4">Aperçu — {preview.length} associations</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {preview.map((a) => (
            <li key={a.id} className="panel p-5">
              <p className="font-semibold">{a.name}</p>
              <p className="mt-1 text-sm text-fg-2">{a.causes.map((c) => CAUSES[c as keyof typeof CAUSES] ?? c).join(" · ")}{a.city ? ` — ${a.city}` : ""}</p>
              <p className="mt-3 line-clamp-2 text-sm">{a.description}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-fg-2">Inscrivez-vous pour découvrir toutes les associations et leurs missions.</p>
      </Gate>
    );
  }
  const list = await listAssociations(100);
  return (
    <div className="container-x py-10">
      <PageHeader index="Annuaire" title="Associations">
        Associations inscrites et leurs besoins ouverts. La vérification affichée est <strong className="text-fg">simulée</strong> en démo.
      </PageHeader>
      {list.length ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => (
            <li key={a.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg"><Link href={`/organisations/${a.id}`} className="after:absolute after:inset-0 hover:underline decoration-accent underline-offset-4">{a.name}</Link></h2>
              </div>
              <div className="mt-2"><VerificationStatus status={a.verification} /></div>
              <p className="mt-3 line-clamp-3 text-sm text-fg-2">{a.description}</p>
              <p className="mt-auto pt-4 text-sm">
                <span className="num">{a.openMissions}</span> <span className="text-fg-2">mission(s) ouverte(s) · {a.causes.map((c) => CAUSES[c as keyof typeof CAUSES] ?? c).join(", ")}</span>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-8"><EmptyState title="Aucune association inscrite." /></div>
      )}
    </div>
  );
}
