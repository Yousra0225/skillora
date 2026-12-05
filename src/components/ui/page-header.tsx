export function PageHeader({
  index,
  title,
  children,
  actions,
}: {
  index?: string;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {index ? <p className="eyebrow mb-3">{index}</p> : null}
        <h1 className="text-3xl sm:text-4xl">{title}</h1>
        {children ? <div className="mt-3 max-w-2xl text-fg-2">{children}</div> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}
