import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Server pagination preserving the current filters in a shareable URL. */
export function Pagination({
  page,
  pages,
  basePath,
  params,
}: {
  page: number;
  pages: number;
  basePath: string;
  params: Record<string, string | undefined>;
}) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) q.set(k, v);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return s ? `${basePath}?${s}` : basePath;
  };
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-4">
      {page > 1 ? (
        <Link href={href(page - 1)} className="btn btn-outline btn-sm" rel="prev">
          <ChevronLeft size={16} aria-hidden="true" /> Précédent
        </Link>
      ) : (
        <span />
      )}
      <p className="num text-sm text-fg-2">
        Page {page} / {pages}
      </p>
      {page < pages ? (
        <Link href={href(page + 1)} className="btn btn-outline btn-sm" rel="next">
          Suivant <ChevronRight size={16} aria-hidden="true" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}
