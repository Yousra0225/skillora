"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { href: string; label: string; badge?: number };

export function DashboardNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="My dashboard">
      <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((i) => {
          const active = i.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(i.href);
          return (
            <li key={i.href} className="shrink-0">
              <Link
                href={i.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center justify-between gap-3 rounded-[4px] border-l-2 px-3 py-2 text-sm ${
                  active ? "border-l-primary bg-surface-2 text-fg" : "border-l-transparent text-fg-2 hover:bg-surface hover:text-fg"
                }`}
              >
                {i.label}
                {i.badge ? <span className="num rounded-[3px] bg-primary px-1.5 text-[0.7rem] text-white">{i.badge}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
