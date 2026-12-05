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
        <nav aria-label="Liens de pied de page">
          <ul className="grid gap-2">
            <li><Link className="hover:text-fg" href="/missions">Missions</Link></li>
            <li><Link className="hover:text-fg" href="/prestations">Prestations offertes</Link></li>
            <li><Link className="hover:text-fg" href="/tarifs">Tarifs</Link></li>
            <li><Link className="hover:text-fg" href="/legal">Mentions, CGU et confidentialité</Link></li>
          </ul>
        </nav>
        <p className="border-l-[3px] border-l-warning pl-3">
          Prototype de démonstration. Financements et abonnements <strong className="text-fg">simulés</strong> : aucun
          paiement réel. Les organisations et personnes présentées sont <strong className="text-fg">fictives</strong>.
        </p>
      </div>
    </footer>
  );
}
