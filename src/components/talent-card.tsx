import Link from "next/link";
import { CATEGORIES, LEVELS, skillLabel } from "@/lib/taxonomy";

export type TalentRow = {
  id: string;
  name: string;
  title: string;
  category: string | null;
  level: string | null;
  city: string | null;
  skills: string[];
  completed: number;
};

export function Initials({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const initials = name
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center rounded-full border border-line bg-surface-2 font-mono font-semibold text-fg ${
        size === "lg" ? "h-16 w-16 text-xl" : "h-10 w-10 text-sm"
      }`}
    >
      {initials}
    </span>
  );
}

export function TalentCard({ t }: { t: TalentRow }) {
  return (
    <article className="card flex h-full flex-col p-5">
      <div className="flex items-center gap-3">
        <Initials name={t.name} />
        <div className="min-w-0">
          <h3 className="truncate text-base">
            <Link href={`/talents/${t.id}`} className="after:absolute after:inset-0 hover:underline underline-offset-4 decoration-accent">
              {t.name}
            </Link>
          </h3>
          <p className="truncate text-sm text-fg-2">{t.title}</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-fg-2">
        {t.category ? CATEGORIES[t.category as keyof typeof CATEGORIES] : ""}
        {t.level ? ` · ${LEVELS[t.level as keyof typeof LEVELS]}` : ""}
        {t.city ? ` · ${t.city}` : ""}
      </p>
      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Compétences">
        {t.skills.slice(0, 4).map((s) => (
          <li key={s} className="tag">
            {skillLabel(s)}
          </li>
        ))}
      </ul>
      <p className="num mt-auto border-t border-line pt-3 text-sm">
        <strong>{t.completed}</strong> <span className="text-fg-2">mission{t.completed > 1 ? "s" : ""} validée{t.completed > 1 ? "s" : ""}</span>
      </p>
    </article>
  );
}
