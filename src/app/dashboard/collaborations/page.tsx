import type { Metadata } from "next";
import Link from "next/link";
import { requireRole, getOwnOrganization } from "@/lib/session";
import { formatDate } from "@/lib/format";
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
      <PageHeader index={me.role === "professional" ? "Professional" : "Non-profit"} title="Collaborations">
        Created from an accepted application or an accepted service request.
      </PageHeader>
      {list.length ? (
        <div className="table-wrap mt-6">
          <table className="table">
            <thead><tr><th scope="col">Collaboration</th><th scope="col">{me.role === "professional" ? "Non-profit" : "Professional"}</th><th scope="col">Source</th><th scope="col">Status</th><th scope="col">Updated</th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id}>
                  <td><Link href={`/dashboard/collaborations/${c.id}`} className="link">{c.snapshot.title}</Link></td>
                  <td>{me.role === "professional" ? c.associationName : c.professionalName}</td>
                  <td className="text-fg-2">{c.source === "mission" ? "Mission" : "Service"}</td>
                  <td><CollaborationStatus status={c.status} /></td>
                  <td className="num text-fg-2">{formatDate(c.updatedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6"><EmptyState title="No collaborations yet." action={me.role === "professional" ? { href: "/missions", label: "Explore missions" } : { href: "/services", label: "Request a service" }} /></div>
      )}
    </>
  );
}
