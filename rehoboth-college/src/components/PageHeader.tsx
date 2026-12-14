import Link from "next/link";

export function PageHeader({
  title,
  intro,
  crumbs = [],
}: {
  title: string;
  intro?: string;
  crumbs?: { href?: string; label: string }[];
}) {
  return (
    <header className="border-b border-primary/10 bg-secondary-light">
      <div className="mx-auto max-w-site px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs text-primary/70">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="hover:text-primary">
                Home
              </Link>
            </li>
            {crumbs.map((c) => (
              <li key={c.label} className="flex items-center gap-1.5">
                <span aria-hidden="true">/</span>
                {c.href ? (
                  <Link href={c.href} className="hover:text-primary">
                    {c.label}
                  </Link>
                ) : (
                  <span aria-current="page">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {intro ? (
          <p className="mt-3 max-w-2xl text-primary/80">{intro}</p>
        ) : null}
      </div>
    </header>
  );
}
