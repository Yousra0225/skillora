import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Lock } from "lucide-react";

/**
 * Presentation page shown instead of a catalogue when the visitor is signed out
 * or their account/plan does not grant access. Invites to sign up; never fakes content.
 */
export function Gate({
  index,
  title,
  intro,
  points,
  image,
  imageAlt,
  next,
  reason = "signup",
  children,
}: {
  index: string;
  title: string;
  intro: string;
  points: string[];
  image: string;
  imageAlt: string;
  next: string;
  reason?: "signup" | "plan" | "role";
  children?: React.ReactNode;
}) {
  return (
    <div className="container-x py-10 md:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <p className="eyebrow rise">{index}</p>
          <h1 className="rise mt-4 text-4xl sm:text-5xl" style={{ "--rise-delay": "80ms" } as React.CSSProperties}>{title}</h1>
          <p className="rise mt-5 max-w-xl text-lg text-fg-2" style={{ "--rise-delay": "160ms" } as React.CSSProperties}>{intro}</p>
          <ul className="rise mt-8 grid gap-3" style={{ "--rise-delay": "240ms" } as React.CSSProperties}>
            {points.map((p) => (
              <li key={p} className="flex gap-3">
                <Check size={18} className="mt-0.5 shrink-0 text-success" aria-hidden="true" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <div className="rise mt-8 flex flex-col gap-3" style={{ "--rise-delay": "320ms" } as React.CSSProperties}>
            <p className="flex items-center gap-2 text-sm text-fg-2">
              <Lock size={14} aria-hidden="true" />
              {reason === "signup"
                ? "Contenu accessible après inscription (gratuite)."
                : reason === "plan"
                  ? "Contenu réservé aux entreprises abonnées Connect ou Impact."
                  : "Contenu réservé à un autre type de compte."}
            </p>
            <div className="flex flex-wrap gap-3">
              {reason === "signup" ? (
                <>
                  <Link href="/inscription" className="btn btn-primary">
                    Créer un compte <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link href={`/connexion?next=${encodeURIComponent(next)}`} className="btn btn-outline">
                    J’ai déjà un compte
                  </Link>
                </>
              ) : reason === "plan" ? (
                <Link href="/espace/abonnement" className="btn btn-primary">
                  Voir les plans entreprise <ArrowRight size={16} aria-hidden="true" />
                </Link>
              ) : (
                <Link href="/espace" className="btn btn-outline">
                  Retour à mon espace
                </Link>
              )}
            </div>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] lg:aspect-[4/5]">
          <Image src={image} alt={imageAlt} fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="kenburns object-cover" />
        </div>
      </div>
      {children ? <div className="mt-16">{children}</div> : null}
    </div>
  );
}
