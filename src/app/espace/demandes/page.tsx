import type { Metadata } from "next";
import Link from "next/link";
import { getOwnOrganization, requireRole } from "@/lib/session";
import { dateFr } from "@/lib/format";
import { listRequestsReceived, listRequestsSent } from "@/server/queries";
import { withdrawRequestAction } from "@/app/actions/services";
import { ActionButton } from "@/components/forms/action-button";
import { RequestDecisionForm } from "@/components/forms/offer-form";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ApplicationStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "Demandes de prestation" };

export default async function RequestsPage() {
  const me = await requireRole("professional", "association");
  const isPro = me.role === "professional";
  const org = isPro ? null : await getOwnOrganization(me.id);
  const list = isPro ? await listRequestsReceived(me.id) : org ? await listRequestsSent(org.id) : [];
  return (
    <>
      <PageHeader index={isPro ? "Professionnel" : "Association"} title={isPro ? "Demandes reçues" : "Demandes envoyées"}
        actions={isPro ? null : <Link href="/prestations" className="btn btn-primary btn-sm">Catalogue des prestations</Link>}>
        {isPro ? "Accepter une demande réserve un créneau et crée la collaboration." : "Suivez vos demandes de prestations offertes."}
      </PageHeader>
      {list.length ? (
        <ul className="mt-6 flex flex-col gap-3">
          {list.map((r) => (
            <li key={r.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold"><Link href={`/prestations/${r.offerId}`} className="link">{r.offerTitle}</Link></p>
                  <p className="text-sm text-fg-2">{isPro ? r.associationName : `par ${r.professionalName}`} · {dateFr(r.createdAt)}{r.desiredDate ? ` · souhaitée le ${dateFr(r.desiredDate)}` : ""}</p>
                </div>
                <ApplicationStatus status={r.status} />
              </div>
              <p className="mt-3 whitespace-pre-line text-sm">{r.message}</p>
              {r.responseMessage ? <p className="mt-3 border-l-2 border-line pl-3 text-sm text-fg-2">Réponse : {r.responseMessage}</p> : null}
              <div className="mt-4 border-t border-line pt-4">
                {r.collaborationId ? <Link href={`/espace/collaborations/${r.collaborationId}`} className="btn btn-outline btn-sm">Ouvrir la collaboration</Link>
                  : r.status === "pending" && isPro ? <RequestDecisionForm requestId={r.id} />
                  : r.status === "pending" ? <ActionButton action={withdrawRequestAction.bind(null, r.id)} label="Retirer la demande" confirm="Retirer ?" className="btn btn-danger btn-sm" />
                  : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6"><EmptyState title="Aucune demande." action={isPro ? { href: "/espace/prestations", label: "Mes prestations" } : { href: "/prestations", label: "Voir les prestations" }} /></div>
      )}
    </>
  );
}
