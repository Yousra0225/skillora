import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { Logo } from "./ui/logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-line">
      <div className="container-x grid gap-8 py-10 text-sm text-fg-2 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm">{BRAND.tagline}</p>
        </div>
        <nav aria-label="Footer links">
          <ul className="grid gap-2">
            <li><Link className="hover:text-fg" href="/missions">Missions</Link></li>
            <li><Link className="hover:text-fg" href="/services">Donated services</Link></li>
            <li><Link className="hover:text-fg" href="/pricing">Pricing</Link></li>
            <li><Link className="hover:text-fg" href="/legal">Legal notice, terms and privacy</Link></li>
          </ul>
        </nav>
        <p className="border-l-[3px] border-l-warning pl-3">
          Demo prototype. Funding and subscriptions are <strong className="text-fg">simulated</strong>: no real
          payment takes place. All organizations and people shown are <strong className="text-fg">fictional</strong>.
        </p>
      </div>
    </footer>
  );
}
