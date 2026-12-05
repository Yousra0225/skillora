import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/session";
import { dateFr, eur } from "@/lib/format";
import { SIMULATION_NOTICE } from "@/lib/brand";
import { listFundingsBy } from "@/server/queries";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Status } from "@/components/ui/status";

export const metadata: Metadata = { title: "Financements" };

export default async function FundingsPage() {
  const me = await requireRole("professional", "company");
  const list = await listFundingsBy(me.id);
  const total = list.filter((f) => f.status === "confirmed").reduce((s, f) => s + f.amountCents, 0);
  return (
    <>
      <PageHeader index={SIMULATION_NOTICE} title={me.role === "company" ? "Financements" : "Mes contributions"}
        actions={<Link href="/missions?type=to_fund" className="btn btn-primary btn-sm">Financer une mission</Link>}>
        Total confirmé : <strong className="num text-fg">{eur(total)}</strong>
      </PageHeader>
      {list.length ? (
        <div className="table-wrap mt-6">
          <table className="table">
            <thead><tr><th scope="col">Mission</th><th scope="col">Association</th><th scope="col">Montant</th><th scope="col">Frais</th><th scope="col">Mission</th><th scope="col">Date</th></tr></thead>
            <tbody>
              {list.map((f) => (
                <tr key={f.id}>
                  <td><Link href={`/missions/${f.missionId}`} className="link">{f.missionTitle}</Link></td>
                  <td>{f.associationName}</td>
                  <td className="num">{eur(f.amountCents)}</td>
                  <td className="num text-fg-2">{eur(f.feeCents)}</td>
                  <td>{f.fundingStatus === "secured" ? <Status tone="green">Financée</Status> : <Status tone="amber">En collecte</Status>}</td>
                  <td className="num text-fg-2">{dateFr(f.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6"><EmptyState title="Aucun financement." action={{ href: "/missions?type=to_fund", label: "Voir les missions à financer" }} /></div>
      )}
    </>
  );
}
