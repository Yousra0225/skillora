import Link from "next/link";
import { BRAND } from "@/lib/brand";

/** Typographic logo: a solid red square marks the "donation" — the gift of a skill. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 no-underline ${className}`} aria-label={`${BRAND.name}, accueil`}>
      <span aria-hidden="true" className="grid h-6 w-6 place-items-center rounded-[3px] bg-primary font-mono text-[0.7rem] font-bold text-white">
        SD
      </span>
      <span className="text-[1.15rem] font-semibold tracking-[-0.03em] text-fg">
        Skill<span className="text-fg-2">Donation</span>
      </span>
    </Link>
  );
}
