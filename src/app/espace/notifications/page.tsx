import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { dateFr } from "@/lib/format";
import { listNotifications } from "@/server/queries";
import { markReadAction } from "@/app/actions/account";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage() {
  const me = await requireUser();
  const list = await listNotifications(me.id);
  const unread = list.filter((n) => !n.readAt).length;
  return (
    <>
      <PageHeader index="Activité" title="Notifications"
        actions={unread ? <form action={markReadAction.bind(null, "all")}><button type="submit" className="btn btn-outline btn-sm">Tout marquer comme lu</button></form> : null}>
        {unread} non lue{unread > 1 ? "s" : ""}.
      </PageHeader>
      {list.length ? (
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {list.map((n) => (
            <li key={n.id} className={`flex flex-wrap items-center justify-between gap-3 py-4 ${n.readAt ? "text-fg-2" : ""}`}>
              <div className="flex min-w-0 items-start gap-3">
                <span aria-hidden="true" className={`mt-2 h-2 w-2 shrink-0 ${n.readAt ? "bg-transparent" : "bg-primary"}`} />
                <div>
                  <Link href={n.href} className="link">{n.title}</Link>
                  <p className="num text-xs text-fg-2">{dateFr(n.createdAt)}{n.readAt ? " · lue" : " · non lue"}</p>
                </div>
              </div>
              {!n.readAt ? (
                <form action={markReadAction.bind(null, n.id)}><button type="submit" className="btn btn-ghost btn-sm">Marquer comme lue</button></form>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6"><EmptyState title="Aucune notification." /></div>
      )}
    </>
  );
}
