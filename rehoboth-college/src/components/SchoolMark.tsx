/**
 * Neutral school emblem used until the school supplies its own logo.
 * Drawn inline so it stays sharp at every size and costs no extra request.
 */
export function SchoolMark({
  className,
  label,
}: {
  className?: string;
  label?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path
        d="M32 3 56 11v18c0 14-10 24-24 32C18 53 8 43 8 29V11L32 3Z"
        className="fill-primary"
      />
      <circle cx="32" cy="21" r="6" className="fill-secondary" />
      <path
        d="M17 31c5-2 10-2 15 1 5-3 10-3 15-1v16c-5-2-10-2-15 1-5-3-10-3-15-1V31Z"
        className="fill-white"
      />
      <path d="M32 32v16" className="stroke-primary" strokeWidth="2" />
      <path
        d="M21 36h7M21 40h7M36 36h7M36 40h7"
        className="stroke-accent"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}
