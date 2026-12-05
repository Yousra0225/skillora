import type { Metadata } from "next";
import Link from "next/link";
import { requireRole, getOwnOrganization } from "@/lib/session";
import { dateFr } from "@/lib/format";
import { listCollaborations } from "@/server/queries";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { CollaborationStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "Collaborations" };

export default async function CollaborationsPage() {
  const me = await requireRole("professional", "association");
  const org = me.role === "association" ? await getOwnOrganization(me.id) : null;
  const list = me.role === "professional" ? await listCollaborations({ professionalId: me.id }) : org ? await listCollaborations({ associationId: org.id }) : [];
  return (
    <>
      <PageHeader index={me.role === "professional" ? "Professionnel" : "Association"} title="Collaborations">
        Issues d’une candidature acceptée ou d’une demande de prestation acceptée.
      </PageHeader>
      {list.length ? (
        <div className="table-wrap mt-6">
          <table className="table">
            <thead><tr><th scope="col">Collaboration</th><th scope="col">{me.role === "professional" ? "Association" : "Professionnel"}</th><th scope="col">Origine</th><th scope="col">État</th><th scope="col">Mise à jour</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id}>
                  <td><Link href={`/espace/collaborations/${c.id}`} className="link">{c.snapshot.title}</Link></td>
                  <td>{me.role === "professional" ? c.associationName : c.professionalName}</td>
                  <td className="text-fg-2">{c.source === "mission" ? "Mission" : "Prestation"}</td>
                  <td><CollaborationStatus status={c.status} /></td>
                  <td className="num text-fg-2">{dateFr(c.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6"><EmptyState title="Aucune collaboration." action={me.role === "professional" ? { href: "/missions", label: "Explorer les missions" } : { href: "/prestations", label: "Demander une prestation" }} /></div>
      )}
    </>
  );
}
