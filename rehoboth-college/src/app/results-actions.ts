"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { CA1_MAX, CA2_MAX, EXAM_MAX, TERMS } from "@/lib/results";
import { str } from "@/lib/forms";

export type ResultActionState = { ok: boolean; message: string };

type ResultRowInput = { subject: string; ca1: number; ca2: number; exam: number };

const SESSION_RE = /^\d{4}\/\d{4}$/;
const TERM_VALUES = TERMS.map((t) => t.value) as string[];

function bad(message: string): ResultActionState {
  return { ok: false, message };
}

/** Readable message for the write errors that can realistically happen. */
function writeError(action: string, error: { code?: string; message: string }): string {
  if (error.code === "42501" || /row-level security/i.test(error.message)) {
    return "You do not have permission to change these results.";
  }
  if (error.code === "23505") {
    return "These results were changed elsewhere. Reload the page and try again.";
  }
  return `${action}. Please try again.`;
}

/**
 * Who may touch this student's results: an admin, or an active teacher
 * assigned to the student's class. RLS enforces the same rule; this is the
 * readable check.
 */
async function authoriseStudent(studentId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, message: "Sign in first." };

  const { data: student } = await supabase
    .from("students")
    .select("id, class_level, status")
    .eq("id", studentId)
    .maybeSingle();
  if (!student) return { ok: false as const, message: "Student not found." };

  const { data: admin } = await supabase.rpc("is_admin");
  const isAdmin = Boolean(admin);

  if (!isAdmin) {
    const { data: teacher } = await supabase
      .from("teachers")
      .select("status")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!teacher || teacher.status !== "active") {
      return { ok: false as const, message: "Your teacher account is not active. Contact the school office." };
    }
    if (student.status !== "active") {
      return { ok: false as const, message: "That student is no longer active." };
    }

    const { data: classes } = await supabase
      .from("teacher_classes")
      .select("class_level")
      .eq("teacher_id", user.id);
    const teaches = (classes ?? []).some((c) => c.class_level === student.class_level);
    if (!teaches) {
      return { ok: false as const, message: "You are not assigned to this student's class." };
    }
  }

  return { ok: true as const, supabase, user, isAdmin, student };
}

function parseRows(raw: string): ResultRowInput[] | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 25) return null;

  const rows: ResultRowInput[] = [];
  const seen = new Set<string>();
  for (const item of parsed) {
    if (!item || typeof item !== "object") return null;
    const row = item as Record<string, unknown>;
    const subject = typeof row.subject === "string" ? row.subject.trim().slice(0, 80) : "";
    const ca1 = Number(row.ca1);
    const ca2 = Number(row.ca2);
    const exam = Number(row.exam);
    if (!subject) return null;
    if (seen.has(subject.toLowerCase())) return null;
    if (![ca1, ca2, exam].every(Number.isFinite)) return null;
    if (ca1 < 0 || ca1 > CA1_MAX || ca2 < 0 || ca2 > CA2_MAX || exam < 0 || exam > EXAM_MAX) {
      return null;
    }
    seen.add(subject.toLowerCase());
    rows.push({
      subject: subject.replace(/\s+/g, " "),
      ca1: Math.round(ca1 * 2) / 2,
      ca2: Math.round(ca2 * 2) / 2,
      exam: Math.round(exam * 2) / 2,
    });
  }
  return rows;
}

/* --------------------------- Scores (CA1/CA2/Exam) ------------------------ */

export async function saveResultScores(formData: FormData): Promise<ResultActionState> {
  const studentId = str(formData, "student_id", 60);
  const session = str(formData, "session", 20);
  const term = str(formData, "term", 20);
  const intent = str(formData, "intent", 20) === "publish" ? "published" : "draft";

  if (!studentId) return bad("Missing student.");
  if (!SESSION_RE.test(session)) return bad("Choose a valid session, e.g. 2026/2027.");
  if (!TERM_VALUES.includes(term)) return bad("Choose a valid term.");

  const rows = parseRows(str(formData, "rows", 20000));
  if (!rows) {
    return bad(
      `Scores must be whole or half marks within CA1 ${CA1_MAX}, CA2 ${CA2_MAX}, Exam ${EXAM_MAX}, with a unique subject on each row.`,
    );
  }

  const auth = await authoriseStudent(studentId);
  if (!auth.ok) return bad(auth.message);
  const { supabase, user, isAdmin, student } = auth;

  const { error } = await supabase.from("results").upsert(
    rows.map((row) => ({
      student_id: studentId,
      session,
      term,
      class_level: student.class_level,
      subject: row.subject,
      ca1: row.ca1,
      ca2: row.ca2,
      exam: row.exam,
      status: intent,
      teacher_id: isAdmin ? null : user.id,
    })),
    { onConflict: "student_id,session,term,subject" },
  );
  if (error) return bad(writeError("Could not save scores", error));

  // Remove subjects that were taken off the grid.
  const keep = new Set(rows.map((row) => row.subject.toLowerCase()));
  const { data: existing } = await supabase
    .from("results")
    .select("id, subject")
    .eq("student_id", studentId)
    .eq("session", session)
    .eq("term", term);
  const stale = (existing ?? []).filter((row) => !keep.has(String(row.subject).toLowerCase()));
  if (stale.length > 0) {
    await supabase
      .from("results")
      .delete()
      .in(
        "id",
        stale.map((row) => row.id),
      );
  }

  // A published term needs a sheet row so the report card has a home.
  await supabase.from("result_sheets").upsert(
    {
      student_id: studentId,
      session,
      term,
      class_level: student.class_level,
      ...(intent === "published" ? { published: true, published_at: new Date().toISOString() } : {}),
    },
    { onConflict: "student_id,session,term", ignoreDuplicates: intent !== "published" },
  );

  revalidatePath("/admin/results");
  revalidatePath("/teacher");
  revalidatePath(`/admin/students/${studentId}`);
  revalidatePath("/parent");

  return {
    ok: true,
    message:
      intent === "published"
        ? `Published ${rows.length} subject${rows.length === 1 ? "" : "s"} to parents.`
        : "Draft saved. Parents cannot see it yet.",
  };
}

/* ------------------------- Report sheet details -------------------------- */

export async function saveResultSheet(formData: FormData): Promise<ResultActionState> {
  const studentId = str(formData, "student_id", 60);
  const session = str(formData, "session", 20);
  const term = str(formData, "term", 20);
  if (!studentId) return bad("Missing student.");
  if (!SESSION_RE.test(session)) return bad("Choose a valid session.");
  if (!TERM_VALUES.includes(term)) return bad("Choose a valid term.");

  const auth = await authoriseStudent(studentId);
  if (!auth.ok) return bad(auth.message);
  const { supabase, user, isAdmin, student } = auth;

  const int = (key: string, label: string) => {
    const raw = str(formData, key, 10);
    if (raw === "") return null;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 400) {
      throw new RangeError(`${label} must be a whole number between 0 and 400.`);
    }
    return n;
  };
  const publish = str(formData, "publish", 5) === "yes";

  let daysOpen: number | null;
  let daysPresent: number | null;
  try {
    daysOpen = int("days_open", "Days opened");
    daysPresent = int("days_present", "Days present");
  } catch (err) {
    return bad(err instanceof Error ? err.message : "Enter whole numbers for attendance.");
  }

  const record: Record<string, unknown> = {
    student_id: studentId,
    session,
    term,
    class_level: student.class_level,
    days_open: daysOpen,
    days_present: daysPresent,
    teacher_remark: str(formData, "teacher_remark", 600) || null,
    next_term_begins: str(formData, "next_term_begins", 10) || null,
    published: publish,
    published_at: publish ? new Date().toISOString() : null,
  };
  if (isAdmin) {
    record.principal_remark = str(formData, "principal_remark", 600) || null;
  }

  const { error } = await supabase
    .from("result_sheets")
    .upsert(record, { onConflict: "student_id,session,term" });
  if (error) return bad(writeError("Could not save the report sheet", error));

  if (publish) {
    await supabase
      .from("results")
      .update({ status: "published" })
      .eq("student_id", studentId)
      .eq("session", session)
      .eq("term", term);
  }

  revalidatePath("/admin/results");
  revalidatePath("/teacher");
  revalidatePath(`/admin/students/${studentId}`);
  revalidatePath("/parent");

  return {
    ok: true,
    message: publish
      ? "Report sheet published. Linked parents can now view and print it."
      : "Report sheet saved as a draft.",
  };
}

/* ---------------------------- Publish a class ---------------------------- */

export async function publishClassResults(
  classLevelRaw: string,
  sessionRaw: string,
  termRaw: string,
): Promise<ResultActionState> {
  const classLevel = classLevelRaw.slice(0, 20);
  const session = sessionRaw.slice(0, 20);
  const term = termRaw.slice(0, 20);
  if (!classLevel) return bad("Choose a class.");
  if (!SESSION_RE.test(session)) return bad("Choose a valid session.");
  if (!TERM_VALUES.includes(term)) return bad("Choose a valid term.");

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return bad("Sign in first.");

  const { data: admin } = await supabase.rpc("is_admin");
  if (!admin) {
    const { data: teacher } = await supabase
      .from("teachers")
      .select("status")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!teacher || teacher.status !== "active") {
      return bad("Your teacher account is not active. Contact the school office.");
    }
    const { data: classes } = await supabase
      .from("teacher_classes")
      .select("class_level")
      .eq("teacher_id", user.id);
    if (!(classes ?? []).some((c) => c.class_level === classLevel)) {
      return bad("You are not assigned to that class.");
    }
  }

  const now = new Date().toISOString();
  const { error: resultsError } = await supabase
    .from("results")
    .update({ status: "published" })
    .eq("class_level", classLevel)
    .eq("session", session)
    .eq("term", term);
  if (resultsError) return bad(writeError("Could not publish results", resultsError));

  const { error: sheetsError } = await supabase
    .from("result_sheets")
    .update({ published: true, published_at: now })
    .eq("class_level", classLevel)
    .eq("session", session)
    .eq("term", term);
  if (sheetsError) return bad("Results were published, but the report sheets could not be updated. Try publishing again.");

  revalidatePath("/admin/results");
  revalidatePath("/teacher");
  revalidatePath("/parent");
  return { ok: true, message: `${classLevel} results for ${session}, ${term} term are now live for parents.` };
}
