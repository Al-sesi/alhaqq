import { requireAdmin } from "@/lib/supabase/server";
import {
  createTeacherAccount,
  saveTeacherClasses,
  resetAccountPassword,
  deletePortalAccount,
  setTeacherStatus,
  promoteTeacherClasses,
} from "@/app/admin/accounts-actions";
import { CreateTeacherForm, TeacherRowActions } from "./TeacherForms";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminTeachersPage() {
  const { supabase } = await requireAdmin();

  const [{ data: teacherRows, error }, { data: classRows }] = await Promise.all([
    supabase
      .from("teachers")
      .select("user_id, full_name, email, phone, title, status, created_at")
      .order("full_name"),
    supabase.from("teacher_classes").select("teacher_id, class_level").order("class_level"),
  ]);

  const teachers = teacherRows ?? [];
  const classesByTeacher = new Map<string, string[]>();
  for (const row of classRows ?? []) {
    const list = classesByTeacher.get(row.teacher_id) ?? [];
    list.push(row.class_level);
    classesByTeacher.set(row.teacher_id, list);
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary">Teachers</h1>
          <p className="mt-1 max-w-2xl text-sm text-primary/60">
            Every class teacher gets a dashboard at{" "}
            <span className="font-mono text-xs">/teacher/login</span> to compile CA1, CA2 and
            exam scores and publish results for the classes assigned to them.
          </p>
        </div>
        <CreateTeacherForm action={createTeacherAccount} />
      </div>

      {error ? (
        <p className="mt-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          Could not load teachers: {error.message}
        </p>
      ) : null}

      <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-primary/50">
        {teachers.length} teacher account{teachers.length === 1 ? "" : "s"}
      </p>

      {teachers.length === 0 ? (
        <div className="card mt-3 text-center">
          <p className="font-heading text-lg font-bold text-primary">No teacher accounts yet</p>
          <p className="mx-auto mt-1 max-w-md text-sm text-primary/60">
            Create a teacher account and tick the classes they own. They can then log in and
            start entering results.
          </p>
        </div>
      ) : (
        <ul className="mt-3 grid gap-4 lg:grid-cols-2">
          {teachers.map((teacher) => {
            const classes = classesByTeacher.get(teacher.user_id) ?? [];
            return (
              <li key={teacher.user_id} className="card">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-heading text-base font-bold text-primary">
                      {teacher.full_name}
                    </p>
                    {teacher.title ? (
                      <p className="truncate text-xs text-primary/60">{teacher.title}</p>
                    ) : null}
                    <p className="truncate text-xs text-primary/60">{teacher.email || "No email"}</p>
                    {teacher.phone ? (
                      <p className="text-xs text-primary/50">{teacher.phone}</p>
                    ) : null}
                  </div>
                  <span className="shrink-0 rounded-full bg-primary/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-primary/60">
                    {classes.length} class{classes.length === 1 ? "" : "es"}
                  </span>
                  {teacher.status !== "active" ? (
                    <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-800">
                      {teacher.status}
                    </span>
                  ) : null}
                </div>

                {classes.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {classes.map((level) => (
                      <span
                        key={level}
                        className="rounded-full bg-secondary-light px-2.5 py-1 text-[11px] font-semibold text-primary"
                      >
                        {level}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-amber-700">
                    No class assigned — this teacher cannot enter results yet.
                  </p>
                )}

                <p className="mt-2 text-[10px] text-primary/40">
                  Created {formatDate(teacher.created_at)}
                </p>

                <TeacherRowActions
                  teacherId={teacher.user_id}
                  teacherName={teacher.full_name}
                  status={teacher.status}
                  classes={classes}
                  saveClasses={saveTeacherClasses.bind(null, teacher.user_id)}
                  promoteClasses={promoteTeacherClasses.bind(null, teacher.user_id)}
                  resetAction={resetAccountPassword.bind(null, teacher.user_id)}
                  statusAction={setTeacherStatus.bind(null, teacher.user_id)}
                  deleteAction={deletePortalAccount.bind(null, teacher.user_id, "teacher")}
                />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
