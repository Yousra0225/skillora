import Link from "next/link";
import { Bell } from "lucide-react";
import { getCurrentUser } from "@/lib/session";
import { signOutAction } from "@/app/(auth)/actions";
import { unreadCount } from "@/server/queries";
import { Logo } from "./ui/logo";
import { MobileNav } from "./mobile-nav";

export const ROLE_LABEL = { professional: "Professionnel", association: "Association", company: "Entreprise" } as const;

export const PUBLIC_NAV = [
  { href: "/missions", label: "Missions" },
  { href: "/prestations", label: "Prestations" },
  { href: "/talents", label: "Talents" },
  { href: "/associations", label: "Associations" },
  { href: "/tarifs", label: "Tarifs" },
];

export async function SiteHeader() {
  const user = await getCurrentUser();
  const unread = user ? await unreadCount(user.id) : 0;
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95 backdrop-blur-none">
      <div className="container-x flex h-16 items-center gap-6">
        <Logo />
        <nav aria-label="Navigation principale" className="hidden lg:block">
          <ul className="flex gap-1 text-[0.92rem]">
            {PUBLIC_NAV.map((l) => (
              <li key={l.href}>
                <Link className="rounded-[4px] px-3 py-2 text-fg-2 hover:bg-surface-2 hover:text-fg" href={l.href}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto hidden items-center gap-2 lg:flex">
          {user ? (
            <>
              <Link
                href="/espace/notifications"
                className="btn btn-ghost btn-sm relative"
                aria-label={unread ? `Notifications, ${unread} non lues` : "Notifications"}
              >
                <Bell size={18} aria-hidden="true" />
                {unread ? (
                  <span className="num absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-[3px] bg-primary px-1 text-[0.68rem] text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                ) : null}
              </Link>
              <Link href="/espace" className="btn btn-outline btn-sm">
                Mon espace
              </Link>
              <form action={signOutAction}>
                <button type="submit" className="btn btn-ghost btn-sm">
                  Déconnexion
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/connexion" className="btn btn-ghost btn-sm">
                Connexion
              </Link>
              <Link href="/inscription" className="btn btn-primary btn-sm">
                Rejoindre
              </Link>
            </>
          )}
        </div>
        <MobileNav
          links={PUBLIC_NAV}
          user={user ? { name: user.name, role: ROLE_LABEL[user.role], unread } : null}
          signOut={signOutAction}
        />
      </div>
    </header>
  );
}
