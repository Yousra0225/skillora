"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

export function MobileNav({
  links,
  user,
  signOut,
}: {
  links: { href: string; label: string }[];
  user: { name: string; role: string; unread: number } | null;
  signOut: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [lastPath, setLastPath] = useState(pathname);

  // Close on navigation (state adjusted during render, no effect needed).
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="ml-auto lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        className="btn btn-ghost btn-sm"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        <span className="sr-only">{open ? "Fermer le menu" : "Ouvrir le menu"}</span>
      </button>
      {open ? (
        <div id="mobile-menu" className="fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto border-t border-line bg-bg">
          <nav aria-label="Navigation mobile" className="container-x py-4">
            <ul className="flex flex-col">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block border-b border-line py-4 text-lg">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-2">
              {user ? (
                <>
                  <p className="text-sm text-fg-2">
                    {user.name} · {user.role}
                  </p>
                  <Link href="/espace" className="btn btn-primary">
                    Mon espace
                  </Link>
                  <Link href="/espace/notifications" className="btn btn-outline">
                    Notifications{user.unread ? ` (${user.unread})` : ""}
                  </Link>
                  <form action={signOut}>
                    <button type="submit" className="btn btn-ghost w-full">
                      Déconnexion
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/inscription" className="btn btn-primary">
                    Rejoindre
                  </Link>
                  <Link href="/connexion" className="btn btn-outline">
                    Connexion
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
