import Link from "next/link";
import Image from "next/image";
import { requireAdmin } from "@/lib/supabase/server";
import { CLASS_LEVELS } from "@/lib/results";
import { storageUrl } from "@/lib/storage-url";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const STATUS_STYLES: Record<string, string> = {
  active: "bg-green-100 text-green-800",
  suspended: "bg-amber-100 text-amber-800",
  graduated: "bg-sky-100 text-sky-800",
  withdrawn: "bg-red-100 text-red-700",
};

type Row = {
  id: string;
  admission_no: string;
  full_name: string;
  class_level: string;
  status: string;
  photo_path: string | null;
  guardian_phone: string | null;
  gender: string | null;
  created_at: string;
};

export default async function AdminStudentsPage({
  searchParams,
}: {
  searchParams: { q?: string; class?: string; status?: string };
}) {
  const { supabase } = await requireAdmin();

  const q = (searchParams.q ?? "").trim().slice(0, 80);
  const classFilter = CLASS_LEVELS.includes((searchParams.class ?? "") as never)
    ? searchParams.class!
    : "";
  const statusFilter = ["active", "suspended", "graduated", "withdrawn"].includes(
    searchParams.status ?? "",
  )
    ? searchParams.status!
    : "";

  let query = supabase
    .from("students")
    .select(
      "id, admission_no, full_name, class_level, status, photo_path, guardian_phone, gender, created_at",
    )
    .order("class_level")
    .order("last_name")
    .limit(300);

  if (q) {
    const safe = q.replace(/[%,()*]/g, " ").trim();
    if (safe) query = query.or(`full_name.ilike.%${safe}%,admission_no.ilike.%${safe}%`);
  }
  if (classFilter) query = query.eq("class_level", classFilter);
  if (statusFilter) query = query.eq("status", statusFilter);

  const { data, error } = await query;
  const students = (data ?? []) as Row[];
  const filtering = Boolean(q || classFilter || statusFilter);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Students</h1>
          <p className="mt-1 text-sm text-primary/60">
            The school&apos;s student database. Add every learner once; results, parent access,
            the ID card and the student portal all use this record.
          </p>
        </div>
        <Link href="/admin/students/new" className="btn-primary">
          + Add student
        </Link>
      </div>

      <form
        method="get"
        className="mt-6 grid gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-primary/10 sm:grid-cols-[1fr_150px_160px_auto_auto]"
      >
        <div>
          <label htmlFor="q" className="label">
            Search
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Name or admission number"
            className="input !py-2.5"
          />
        </div>
        <div>
          <label htmlFor="class" className="label">
            Class
          </label>
          <select id="class" name="class" defaultValue={classFilter} className="input !py-2.5">
            <option value="">All classes</option>
            {CLASS_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="status" className="label">
            Status
          </label>
          <select id="status" name="status" defaultValue={statusFilter} className="input !py-2.5">
            <option value="">All</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="graduated">Graduated</option>
            <option value="withdrawn">Withdrawn</option>
          </select>
        </div>
        <div className="flex items-end">
          <button type="submit" className="btn-primary !px-4 !py-2.5">
            Filter
          </button>
        </div>
        {filtering ? (
          <div className="flex items-end">
            <Link href="/admin/students" className="btn-outline !px-4 !py-2.5">
              Clear
            </Link>
          </div>
        ) : null}
      </form>

      {error ? (
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          Could not load students: {error.message}
        </p>
      ) : null}

      <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-primary/50">
        {students.length} student{students.length === 1 ? "" : "s"}
        {filtering ? " matched" : " in the database"}
      </p>

      {students.length === 0 ? (
        <div className="card mt-3 text-center">
          <p className="font-heading text-lg font-bold text-primary">
            {filtering ? "No student matches those filters" : "No students yet"}
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-primary/60">
            {filtering
              ? "Try a different name, admission number or class."
              : "Add the first student to start building the database."}
          </p>
          <Link href="/admin/students/new" className="btn-primary mt-4 inline-flex">
            + Add student
          </Link>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-3 hidden overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-primary/10 md:block">
            <table className="w-full text-sm">
              <thead className="bg-secondary-light text-left text-[11px] uppercase tracking-wide text-primary/70">
                <tr>
                  <th className="px-4 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Admission no.</th>
                  <th className="px-4 py-3 font-semibold">Class</th>
                  <th className="px-4 py-3 font-semibold">Guardian phone</th>
                  <th className="px-4 py-3 font-semibold">Added</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-primary/5">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-cream/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar student={student} />
                        <div className="min-w-0">
                          <Link
                            href={`/admin/students/${student.id}`}
                            className="block truncate font-semibold text-primary hover:underline"
                          >
                            {student.full_name}
                          </Link>
                          {student.gender ? (
                            <span className="text-xs text-primary/50">{student.gender}</span>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-primary/70">
                      {student.admission_no}
                    </td>
                    <td className="px-4 py-3 text-primary/80">{student.class_level}</td>
                    <td className="px-4 py-3 text-primary/70">{student.guardian_phone || "—"}</td>
                    <td className="px-4 py-3 text-xs text-primary/50">
                      {formatDate(student.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={student.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/students/${student.id}`}
                        className="text-xs font-semibold text-accent hover:underline"
                      >
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="mt-3 space-y-3 md:hidden">
            {students.map((student) => (
              <li key={student.id}>
                <Link
                  href={`/admin/students/${student.id}`}
                  className="card flex items-start gap-3 !p-4 transition-shadow hover:shadow-md"
                >
                  <Avatar student={student} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-primary">{student.full_name}</p>
                    <p className="mt-0.5 text-xs text-primary/60">
                      {student.class_level} · <span className="font-mono">{student.admission_no}</span>
                    </p>
                    {student.guardian_phone ? (
                      <p className="mt-1 text-xs text-primary/50">{student.guardian_phone}</p>
                    ) : null}
                  </div>
                  <StatusPill status={student.status} />
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function Avatar({ student }: { student: Row }) {
  const url = storageUrl(student.photo_path);
  if (url) {
    return (
      <Image
        src={url}
        alt=""
        width={40}
        height={48}
        className="h-12 w-10 shrink-0 rounded-lg object-cover ring-1 ring-primary/10"
      />
    );
  }
  return (
    <span className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary-light font-heading text-sm font-bold text-primary/50 ring-1 ring-primary/10">
      {student.full_name
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase()}
    </span>
  );
}

function StatusPill({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
        STATUS_STYLES[status] ?? "bg-primary/10 text-primary/70"
      }`}
    >
      {status}
    </span>
  );
}
