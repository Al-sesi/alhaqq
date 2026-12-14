import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/server";
import {
  saveStudent,
  prepareStudentPhotoUpload,
  attachStudentPhoto,
  setStudentPin,
  clearStudentPin,
  linkParent,
  unlinkParent,
} from "@/app/admin/portal-actions";
import { PhotoUploadForm } from "@/components/portal/PhotoUploadForm";
import { storageUrl } from "@/lib/storage-url";
import { formatDate } from "@/lib/utils";
import { StudentForm } from "../StudentForm";
import { PinForm } from "./PinForm";
import { ParentLinkForm, UnlinkParentButton } from "./ParentLinkForm";

export const dynamic = "force-dynamic";

type ParentLink = {
  relationship: string;
  parent: { user_id: string; full_name: string; email: string | null; phone: string | null } | null;
};

export default async function AdminStudentPage({ params }: { params: { id: string } }) {
  const { supabase } = await requireAdmin();

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .eq("id", params.id)
    .maybeSingle();

  if (!student) notFound();

  // Keep the PIN hash on the server — it must never be serialised into the page.
  const hasPin = Boolean(student.portal_pin_hash);
  const { portal_pin_hash: _pinHash, ...studentRecord } = student;

  const [{ data: linkRows }, { data: allParents }, { count: resultCount }, { count: sheetCount }] =
    await Promise.all([
      supabase
        .from("student_parents")
        .select("relationship, parent:parents(user_id, full_name, email, phone)")
        .eq("student_id", params.id),
      supabase
        .from("parents")
        .select("user_id, full_name, email")
        .order("full_name"),
      supabase
        .from("results")
        .select("id", { count: "exact", head: true })
        .eq("student_id", params.id),
      supabase
        .from("result_sheets")
        .select("id", { count: "exact", head: true })
        .eq("student_id", params.id),
    ]);

  const links = ((linkRows ?? []) as unknown as ParentLink[]).filter((l) => l.parent);
  const linkedIds = new Set(links.map((l) => l.parent!.user_id));
  const availableParents = (allParents ?? []).filter((p) => !linkedIds.has(p.user_id));

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/admin/students" className="text-sm font-medium text-accent hover:underline">
            ← Students
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-primary">{student.full_name}</h1>
          <p className="mt-1 text-sm text-primary/60">
            {student.class_level} · <span className="font-mono">{student.admission_no}</span> ·
            added {formatDate(student.created_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/admin/students/${student.id}/id-card`} className="btn-outline !px-4 !py-2">
            View ID card
          </Link>
          <Link href={`/admin/results?student=${student.id}`} className="btn-primary !px-4 !py-2">
            Results
          </Link>
        </div>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card">
            <h2 className="font-heading text-lg font-bold text-primary">Passport photograph</h2>
            <p className="mb-4 mt-1 text-xs text-primary/50">
              Used on the ID card and the report sheet. 4:5 portrait works best.
            </p>
            <PhotoUploadForm
              prepare={prepareStudentPhotoUpload.bind(null, student.id)}
              confirm={attachStudentPhoto.bind(null, student.id)}
              currentUrl={storageUrl(student.photo_path)}
              studentName={student.full_name}
            />
          </section>

          <section>
            <h2 className="mb-3 font-heading text-lg font-bold text-primary">Student details</h2>
            <StudentForm student={studentRecord} action={saveStudent} />
          </section>
        </div>

        <div className="space-y-6">
          <section className="card">
            <h2 className="font-heading text-base font-bold text-primary">Student portal PIN</h2>
            <div className="mt-3">
              <PinForm
                hasPin={hasPin}
                setAction={setStudentPin.bind(null, student.id)}
                clearAction={clearStudentPin.bind(null, student.id)}
              />
            </div>
          </section>

          <section className="card">
            <h2 className="font-heading text-base font-bold text-primary">Linked parents</h2>
            <div className="mt-3 space-y-3">
              {links.length === 0 ? (
                <p className="text-sm text-primary/60">
                  No parent account is linked yet. Parents only see this child&apos;s results and
                  can only send feedback once linked.
                </p>
              ) : (
                <ul className="divide-y divide-primary/5">
                  {links.map((link) => (
                    <li key={link.parent!.user_id} className="flex items-start justify-between gap-3 py-2.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-primary">
                          {link.parent!.full_name}
                        </p>
                        <p className="truncate text-xs text-primary/50">
                          {link.relationship}
                          {link.parent!.email ? ` · ${link.parent!.email}` : ""}
                        </p>
                      </div>
                      <UnlinkParentButton
                        action={unlinkParent.bind(null, student.id, link.parent!.user_id)}
                        name={link.parent!.full_name}
                      />
                    </li>
                  ))}
                </ul>
              )}
              <div className="border-t border-primary/10 pt-3">
                <ParentLinkForm
                  parents={availableParents}
                  action={linkParent.bind(null, student.id)}
                />
              </div>
            </div>
          </section>

          <section className="card">
            <h2 className="font-heading text-base font-bold text-primary">Academics at a glance</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-secondary-light px-3 py-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-primary/50">
                  Result rows
                </dt>
                <dd className="font-heading text-2xl font-bold text-primary">{resultCount ?? 0}</dd>
              </div>
              <div className="rounded-xl bg-secondary-light px-3 py-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-primary/50">
                  Report sheets
                </dt>
                <dd className="font-heading text-2xl font-bold text-primary">{sheetCount ?? 0}</dd>
              </div>
            </dl>
            <Link href={`/admin/results?student=${student.id}`} className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">
              Review and publish results →
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
