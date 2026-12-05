import Link from "next/link";

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: React.ReactNode;
  action?: { href: string; label: string };
}) {
  return (
    <div className="panel flex flex-col items-start gap-3 border-dashed p-6 sm:p-8">
      <p className="eyebrow">Rien pour l’instant</p>
      <h3 className="text-lg">{title}</h3>
      {children ? <div className="max-w-prose text-fg-2">{children}</div> : null}
      {action ? (
        <Link href={action.href} className="btn btn-outline btn-sm">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
