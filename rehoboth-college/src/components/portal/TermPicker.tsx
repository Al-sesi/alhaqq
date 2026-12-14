"use client";

import { useRouter } from "next/navigation";
import { CLASS_LEVELS, TERMS, sessionOptions } from "@/lib/results";

/**
 * Session / term / class selector that rewrites the query string. Used by the
 * admin and teacher dashboards so every page keeps its context.
 */
export function TermPicker({
  basePath,
  session,
  term,
  classLevel,
  showClass = false,
}: {
  basePath: string;
  session: string;
  term: string;
  classLevel?: string;
  showClass?: boolean;
}) {
  const router = useRouter();
  const sessions = sessionOptions(8);
  if (!sessions.includes(session)) sessions.unshift(session);

  function go(next: { session?: string; term?: string; class?: string }) {
    const params = new URLSearchParams();
    params.set("session", next.session ?? session);
    params.set("term", next.term ?? term);
    const cls = showClass ? (next.class ?? classLevel) : undefined;
    if (cls) params.set("class", cls);
    router.push(`${basePath}?${params.toString()}`);
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
      <div className="min-w-0 sm:min-w-[130px]">
        <label htmlFor="picker-session" className="label">
          Session
        </label>
        <select
          id="picker-session"
          value={session}
          onChange={(e) => go({ session: e.target.value })}
          className="input w-full !py-2.5 sm:!py-2"
        >
          {sessions.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      <div className="min-w-0 sm:min-w-[130px]">
        <label htmlFor="picker-term" className="label">
          Term
        </label>
        <select
          id="picker-term"
          value={term}
          onChange={(e) => go({ term: e.target.value })}
          className="input w-full !py-2.5 sm:!py-2"
        >
          {TERMS.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>
      {showClass ? (
        <div className="col-span-2 min-w-0 sm:col-span-1 sm:min-w-[120px]">
          <label htmlFor="picker-class" className="label">
            Class
          </label>
          <select
            id="picker-class"
            value={classLevel}
            onChange={(e) => go({ class: e.target.value })}
            className="input w-full !py-2.5 sm:!py-2"
          >
            {CLASS_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
      ) : null}
    </div>
  );
}
