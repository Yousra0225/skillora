import type { Metadata } from "next";
import Link from "next/link";
import { requireRole, getOwnOrganization } from "@/lib/session";
import { eur } from "@/lib/format";
import { listAssociationMissions } from "@/server/queries";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { CollaborationStatus, KindStatus, LifecycleStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "My missions" };

export default async function MyMissionsPage() {
  const me = await requireRole("association");
  const org = await getOwnOrganization(me.id);
  const missions = org ? await listAssociationMissions(org.id) : [];
  return (
    <>
      <PageHeader index="Non-profit" title="My missions" actions={<Link href="/dashboard/missions/new" className="btn btn-primary btn-sm">Post a need</Link>} />
      {missions.length ? (
        <div className="table-wrap mt-6">
          <table className="table">
            <thead><tr><th scope="col">Mission</th><th scope="col">Type</th><th scope="col">Status</th><th scope="col">Applications</th><th scope="col">Funding</th></tr></thead>
            <tbody>
              {missions.map((m) => (
                <tr key={m.id}>
                  <td><Link href={`/dashboard/missions/${m.id}`} className="link">{m.title}</Link></td>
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
        <div className="mt-6"><EmptyState title="No missions yet." action={{ href: "/dashboard/missions/new", label: "Post a need" }}>Post a skill donation or a paid mission to fund.</EmptyState></div>
      )}
    </>
  );
}
