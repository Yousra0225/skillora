import { requireUser } from "@/lib/session";
import { unreadCount } from "@/server/queries";
import { EspaceNav, type NavItem } from "@/components/espace-nav";
import { ROLE_LABEL } from "@/components/site-header";

export default async function EspaceLayout({ children }: LayoutProps<"/espace">) {
  const me = await requireUser();
  const unread = await unreadCount(me.id);
  const common: NavItem[] = [
    { href: "/espace/notifications", label: "Notifications", badge: unread },
    { href: "/espace/abonnement", label: me.role === "association" ? "Plan" : "Abonnement" },
    { href: "/espace/profil", label: "Profil et paramètres" },
  ];
  const byRole: Record<typeof me.role, NavItem[]> = {
    professional: [
      { href: "/espace", label: "Vue d’ensemble" },
      { href: "/espace/candidatures", label: "Mes candidatures" },
      { href: "/espace/collaborations", label: "Collaborations" },
      { href: "/espace/prestations", label: "Mes prestations" },
      { href: "/espace/demandes", label: "Demandes reçues" },
      { href: "/espace/carriere", label: "Vue carrière" },
      { href: "/espace/financements", label: "Mes contributions" },
    ],
    association: [
      { href: "/espace", label: "Vue d’ensemble" },
      { href: "/espace/missions", label: "Mes missions" },
      { href: "/espace/collaborations", label: "Collaborations" },
      { href: "/espace/demandes", label: "Demandes envoyées" },
    ],
    company: [
      { href: "/espace", label: "Vue d’ensemble" },
      { href: "/espace/financements", label: "Financements" },
    ],
  };
  return (
    <div className="container-x grid grid-cols-1 gap-6 py-8 lg:grid-cols-[220px_1fr] lg:gap-10">
      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <p className="eyebrow mb-3 hidden lg:block">{ROLE_LABEL[me.role]}</p>
        <EspaceNav items={[...byRole[me.role], ...common]} />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
