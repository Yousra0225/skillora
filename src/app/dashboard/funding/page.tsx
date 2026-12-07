import type { Metadata } from "next";
import Link from "next/link";
import { requireRole } from "@/lib/session";
import { formatDate, eur } from "@/lib/format";
import { SIMULATION_NOTICE } from "@/lib/brand";
import { listFundingsBy } from "@/server/queries";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Status } from "@/components/ui/status";

export const metadata: Metadata = { title: "Funding" };

export default async function FundingsPage() {
  const me = await requireRole("professional", "company");
  const list = await listFundingsBy(me.id);
  const total = list.filter((f) => f.status === "confirmed").reduce((s, f) => s + f.amountCents, 0);
  return (
    <>
      <PageHeader index={SIMULATION_NOTICE} title={me.role === "company" ? "Funding" : "My contributions"}
        actions={<Link href="/missions?type=to_fund" className="btn btn-primary btn-sm">Fund a mission</Link>}>
        Confirmed total: <strong className="num text-fg">{eur(total)}</strong>
      </PageHeader>
      {list.length ? (
        <div className="table-wrap mt-6">
          <table className="table">
            <thead><tr><th scope="col">Mission</th><th scope="col">Non-profit</th><th scope="col">Amount</th><th scope="col">Fee</th><th scope="col">Mission</th><th scope="col">Date</th></tr></thead>
            <tbody>
              {list.map((f) => (
                <tr key={f.id}>
                  <td><Link href={`/missions/${f.missionId}`} className="link">{f.missionTitle}</Link></td>
                  <td>{f.associationName}</td>
                  <td className="num">{eur(f.amountCents)}</td>
                  <td className="num text-fg-2">{eur(f.feeCents)}</td>
                  <td>{f.fundingStatus === "secured" ? <Status tone="green">Funded</Status> : <Status tone="amber">Raising funds</Status>}</td>
                  <td className="num text-fg-2">{formatDate(f.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6"><EmptyState title="No funding yet." action={{ href: "/missions?type=to_fund", label: "See missions to fund" }} /></div>
      )}
    </>
  );
}
