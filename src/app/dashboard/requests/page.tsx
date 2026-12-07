import type { Metadata } from "next";
import Link from "next/link";
import { getOwnOrganization, requireRole } from "@/lib/session";
import { formatDate } from "@/lib/format";
import { listRequestsReceived, listRequestsSent } from "@/server/queries";
import { withdrawRequestAction } from "@/app/actions/services";
import { ActionButton } from "@/components/forms/action-button";
import { RequestDecisionForm } from "@/components/forms/offer-form";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ApplicationStatus } from "@/components/ui/status";

export const metadata: Metadata = { title: "Service requests" };

export default async function RequestsPage() {
  const me = await requireRole("professional", "association");
  const isPro = me.role === "professional";
  const org = isPro ? null : await getOwnOrganization(me.id);
  const list = isPro ? await listRequestsReceived(me.id) : org ? await listRequestsSent(org.id) : [];
  return (
    <>
      <PageHeader index={isPro ? "Professional" : "Non-profit"} title={isPro ? "Requests received" : "Requests sent"}
        actions={isPro ? null : <Link href="/services" className="btn btn-primary btn-sm">Service catalogue</Link>}>
        {isPro ? "Accepting a request reserves a slot and creates the collaboration." : "Track your requests for donated services."}
      </PageHeader>
      {list.length ? (
        <ul className="mt-6 flex flex-col gap-3">
          {list.map((r) => (
            <li key={r.id} className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold"><Link href={`/services/${r.offerId}`} className="link">{r.offerTitle}</Link></p>
                  <p className="text-sm text-fg-2">{isPro ? r.associationName : `by ${r.professionalName}`} · {formatDate(r.createdAt)}{r.desiredDate ? ` · wanted by ${formatDate(r.desiredDate)}` : ""}</p>
                </div>
                <ApplicationStatus status={r.status} />
              </div>
              <p className="mt-3 whitespace-pre-line text-sm">{r.message}</p>
              {r.responseMessage ? <p className="mt-3 border-l-2 border-line pl-3 text-sm text-fg-2">Response: {r.responseMessage}</p> : null}
              <div className="mt-4 border-t border-line pt-4">
                {r.collaborationId ? <Link href={`/dashboard/collaborations/${r.collaborationId}`} className="btn btn-outline btn-sm">Open the collaboration</Link>
                  : r.status === "pending" && isPro ? <RequestDecisionForm requestId={r.id} />
                  : r.status === "pending" ? <ActionButton action={withdrawRequestAction.bind(null, r.id)} label="Withdraw request" confirm="Withdraw?" className="btn btn-danger btn-sm" />
                  : null}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6"><EmptyState title="No requests yet." action={isPro ? { href: "/dashboard/services", label: "My services" } : { href: "/services", label: "See services" }} /></div>
      )}
    </>
  );
}
