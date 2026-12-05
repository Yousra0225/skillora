import type { Metadata } from "next";
import Link from "next/link";
import { requireRole, getOwnOrganization } from "@/lib/session";
import { eur } from "@/lib/format";
import { listAssociationMissions } from "@/server/queries";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { CollaborationStatus, KindStatus, LifecycleStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "Mes missions" };

export default async function MyMissionsPage() {
  const me = await requireRole("association");
  const org = await getOwnOrganization(me.id);
  const missions = org ? await listAssociationMissions(org.id) : [];
  return (
    <>
      <PageHeader index="Association" title="Mes missions" actions={<Link href="/espace/missions/nouvelle" className="btn btn-primary btn-sm">Publier un besoin</Link>} />
      {missions.length ? (
        <div className="table-wrap mt-6">
          <table className="table">
            <thead><tr><th scope="col">Mission</th><th scope="col">Type</th><th scope="col">État</th><th scope="col">Candidatures</th><th scope="col">Financement</th></tr></thead>
            <tbody>
              {missions.map((m) => (
                <tr key={m.id}>
                  <td><Link href={`/espace/missions/${m.id}`} className="link">{m.title}</Link></td>
                  <td><KindStatus type={m.type} fundingStatus={m.fundingStatus} /></td>
                  <td className="flex flex-col items-start gap-1"><LifecycleStatus lifecycle={m.lifecycle} />{m.collaborationStatus ? <CollaborationStatus status={m.collaborationStatus} /> : null}</td>
                  <td className="num">{m.pendingApplications}</td>
                  <td className="num">{m.budgetCents ? `${eur(m.fundedCents)} / ${eur(m.budgetCents)}` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6"><EmptyState title="Aucune mission." action={{ href: "/espace/missions/nouvelle", label: "Publier un besoin" }}>Publiez un don de compétences ou une mission rémunérée à financer.</EmptyState></div>
      )}
    </>
  );
}
