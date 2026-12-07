import { requireUser } from "@/lib/session";
import { unreadCount } from "@/server/queries";
import { DashboardNav, type NavItem } from "@/components/dashboard-nav";
import { ROLE_LABEL } from "@/components/site-header";

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  const me = await requireUser();
  const unread = await unreadCount(me.id);
  const common: NavItem[] = [
    { href: "/dashboard/notifications", label: "Notifications", badge: unread },
    { href: "/dashboard/subscription", label: me.role === "association" ? "Plan" : "Subscription" },
    { href: "/dashboard/profile", label: "Profile and settings" },
  ];
  const byRole: Record<typeof me.role, NavItem[]> = {
    professional: [
      { href: "/dashboard", label: "Overview" },
      { href: "/dashboard/applications", label: "My applications" },
      { href: "/dashboard/collaborations", label: "Collaborations" },
      { href: "/dashboard/services", label: "My services" },
      { href: "/dashboard/requests", label: "Requests received" },
      { href: "/dashboard/career", label: "Career view" },
      { href: "/dashboard/funding", label: "My contributions" },
    ],
    association: [
      { href: "/dashboard", label: "Overview" },
      { href: "/dashboard/missions", label: "My missions" },
      { href: "/dashboard/collaborations", label: "Collaborations" },
      { href: "/dashboard/requests", label: "Requests sent" },
    ],
    company: [
      { href: "/dashboard", label: "Overview" },
      { href: "/dashboard/funding", label: "Funding" },
    ],
  };
  return (
    <div className="container-x grid grid-cols-1 gap-6 py-8 lg:grid-cols-[220px_1fr] lg:gap-10">
      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <p className="eyebrow mb-3 hidden lg:block">{ROLE_LABEL[me.role]}</p>
        <DashboardNav items={[...byRole[me.role], ...common]} />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
