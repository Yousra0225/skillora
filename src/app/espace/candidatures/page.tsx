import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/session";
import { dateFr } from "@/lib/format";
import { listProfessionalApplications } from "@/server/queries";
import { withdrawApplicationAction } from "@/app/actions/missions";
import { ActionButton } from "@/components/forms/action-button";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ApplicationStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "Mes candidatures" };

export default async function ApplicationsPage() {
  const me = await requireRole("professional");
  const apps = await listProfessionalApplications(me.id);
  return (
    <>
      <PageHeader index="Professionnel" title="Mes candidatures" actions={<Link href="/missions" className="btn btn-primary btn-sm">Explorer les missions</Link>} />
      {apps.length ? (
        <div className="table-wrap mt-6">
          <table className="table">
            <thead><tr><th scope="col">Mission</th><th scope="col">Association</th><th scope="col">Envoyée</th><th scope="col">État</th><th scope="col">Action</th></tr></thead>
            <tbody>
              {apps.map((a) => (
                <tr key={a.id}>
                  <td><Link href={`/missions/${a.missionId}`} className="link">{a.missionTitle}</Link></td>
                  <td>{a.associationName}</td>
                  <td className="num text-fg-2">{dateFr(a.createdAt)}</td>
                  <td><ApplicationStatus status={a.status} /></td>
                  <td>
                    {a.collaborationId ? <Link href={`/espace/collaborations/${a.collaborationId}`} className="link text-sm">Collaboration</Link>
                      : a.status === "pending" ? <ActionButton action={withdrawApplicationAction.bind(null, a.id)} label="Retirer" confirm="Retirer ?" className="btn btn-danger btn-sm" />
                      : <span className="text-fg-2">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6"><EmptyState title="Aucune candidature." action={{ href: "/missions", label: "Explorer les missions" }}>Les missions gratuites et les missions financées acceptent les candidatures.</EmptyState></div>
      )}
    </>
  );
}
