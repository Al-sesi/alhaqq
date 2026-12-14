import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/server";
import { storageUrl } from "@/lib/storage-url";
import { formatDate } from "@/lib/utils";
import type { InboxType } from "@/lib/inbox";
import { StatusSelect } from "./StatusSelect";

export const dynamic = "force-dynamic";

const TABS: { key: InboxType; label: string; table: string }[] = [
  { key: "admissions", label: "Admission Applications", table: "admission_applications" },
  { key: "enquiries", label: "Enquiries", table: "enquiries" },
  { key: "jobs", label: "Job Applications", table: "job_applications" },
];

export default async function InboxPage({
  searchParams,
}: {
  searchParams: { type?: string };
}) {
  const active = (TABS.find((t) => t.key === searchParams.type) ?? TABS[0]);
  const { supabase } = await requireAdmin();
  const { data: rows } = await supabase
    .from(active.table)
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  return (
    <div>
      <h1 className="text-2xl font-bold text-primary">Inbox</h1>

      <div role="tablist" aria-label="Inbox type" className="mt-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link
            key={t.key}
            role="tab"
            aria-selected={t.key === active.key}
            href={`/admin/inbox?type=${t.key}`}
            className={
              t.key === active.key
                ? "rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
                : "rounded-lg bg-primary/5 px-4 py-2 text-sm font-semibold text-primary/70 hover:bg-primary/10"
            }
          >
            {t.label}
          </Link>
        ))}
      </div>

      {rows && rows.length > 0 ? (
        <ul className="mt-6 space-y-4">
          {rows.map((row) => (
            <InboxCard key={row.id} type={active.key} row={row} />
          ))}
        </ul>
      ) : (
        <p className="card mt-6 text-sm text-primary/60">
          No {active.label.toLowerCase()} yet.
        </p>
      )}
    </div>
  );
}

type InboxRow = { id: string; status?: string | null } & Record<string, string | null>;

function InboxCard({
  type,
  row,
}: {
  type: InboxType;
  row: InboxRow;
}) {
  const title =
    row.child_name ??
    row.name ??
    row.subject ??
    "Message";
  const subtitle =
    type === "admissions"
      ? `${row.class_level ?? ""} — ${row.parent_name ?? ""}`
      : type === "jobs"
        ? (row.career_title ?? "General application")
        : (row.subject ?? "");

  const phone = row.phone;
  const email = row.email;
  const attachment = row.file_path ?? row.cv_path;

  return (
    <li className="card !p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold text-primary">{title}</p>
          {subtitle ? (
            <p className="text-sm text-primary/60">{subtitle}</p>
          ) : null}
          <p className="mt-1 text-xs text-primary/40">
            {formatDate(row.created_at)}
            {row.reference ? ` · Ref: ${row.reference}` : ""}
          </p>
        </div>
        <StatusSelect type={type} id={row.id} status={row.status ?? "new"} />
      </div>
      <dl className="mt-4 grid gap-x-8 gap-y-1.5 text-sm sm:grid-cols-2">
        {(
          [
            ["Child", row.child_name],
            ["Class", row.class_level],
            ["Date of birth", row.date_of_birth],
            ["Parent / guardian", row.parent_name],
            ["Phone", row.phone],
            ["Email", row.email],
            ["Address", row.address],
            ["Previous school", row.previous_school],
            ["Role applied for", row.career_title],
            ["Subject", row.subject],
            ["Page", row.page],
          ] as [string, string][]
        )
          .filter(([, v]) => v)
          .map(([k, v]) => (
            <div key={k} className="flex gap-2">
              <dt className="w-24 shrink-0 text-primary/50 sm:w-32">{k}</dt>
              <dd className="min-w-0 break-words text-primary">{v}</dd>
            </div>
          ))}
      </dl>
      {row.message || row.cover_note ? (
        <blockquote className="mt-3 rounded-lg bg-primary/5 px-4 py-3 text-sm italic text-primary/80">
          {row.message ?? row.cover_note}
        </blockquote>
      ) : null}

      {/* Quick actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        {phone ? (
          <>
            <ActionLink href={`https://wa.me/${String(phone).replace(/\D/g, "")}`} label="WhatsApp" />
            <ActionLink href={`tel:${String(phone).replace(/\s/g, "")}`} label="Call" />
          </>
        ) : null}
        {email ? (
          <ActionLink
            href={`mailto:${email}?subject=${encodeURIComponent(`Re: ${schoolSubject(type, row)}`)}`}
            label="Email"
          />
        ) : null}
        {attachment ? (
          <a
            href={storageUrl(attachment) ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-lg bg-accent/10 px-3 py-1.5 text-xs font-bold text-accent-dark hover:bg-accent/20"
          >
            View attachment
          </a>
        ) : null}
      </div>
    </li>
  );
}

function schoolSubject(type: InboxType, row: Record<string, string | null>): string {
  if (type === "admissions") return `Admission application ${row.reference ?? ""}`;
  if (type === "jobs") return `Your application — ${row.career_title ?? "the school"}`;
  return row.subject ?? "Your enquiry — the school";
}

function ActionLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
      className="rounded-lg bg-primary/5 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/10"
    >
      {label}
    </a>
  );
}
