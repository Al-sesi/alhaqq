import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export type StudentRecord = {
  id: string;
  admission_no: string;
  first_name: string;
  middle_name: string | null;
  last_name: string;
  full_name: string;
  gender: string | null;
  date_of_birth: string | null;
  class_level: string;
  status: string;
  guardian_name: string | null;
  guardian_phone: string | null;
  guardian_email: string | null;
  address: string | null;
  blood_group: string | null;
  allergies: string | null;
  photo_path: string | null;
  created_at: string;
  updated_at: string;
};

export type ParentProfile = {
  user_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  status: string;
};

export type TeacherProfile = {
  user_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  title: string | null;
  status: string;
};

export type TermSummary = {
  total: number;
  average: number;
  subjects: number;
  position: number;
  classSize: number;
  classAverage: number;
};

const STUDENT_COOKIE = "sds_student";
const SESSION_DAYS = 7;

/** Service-role client. Server-only: never import this from a client component. */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase service key is not configured.");
  return createSupabaseClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

/* ------------------------------ Auth guards ------------------------------ */

export async function requireParent() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, parent: null };

  const { data: parent } = await supabase
    .from("parents")
    .select("user_id, full_name, email, phone, status")
    .eq("user_id", user.id)
    .maybeSingle();

  return { supabase, user, parent: (parent as ParentProfile | null) ?? null };
}

export async function requireTeacher() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, teacher: null, classes: [] as string[] };

  const { data: teacher } = await supabase
    .from("teachers")
    .select("user_id, full_name, email, phone, title, status")
    .eq("user_id", user.id)
    .maybeSingle();

  let classes: string[] = [];
  if (teacher) {
    const { data: rows } = await supabase
      .from("teacher_classes")
      .select("class_level")
      .eq("teacher_id", user.id)
      .order("class_level");
    classes = (rows ?? []).map((r) => r.class_level as string);
  }

  return {
    supabase,
    user,
    teacher: (teacher as TeacherProfile | null) ?? null,
    classes,
  };
}

/* --------------------------- Student sessions ---------------------------- */

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function startStudentSession(studentId: string) {
  const raw = randomBytes(32).toString("hex");
  const service = createServiceClient();
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  const { error } = await service.from("student_sessions").insert({
    token_hash: hashToken(raw),
    student_id: studentId,
    expires_at: expires.toISOString(),
  });
  if (error) throw new Error(error.message);

  cookies().set(STUDENT_COOKIE, raw, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function getStudentSession(): Promise<StudentRecord | null> {
  const raw = cookies().get(STUDENT_COOKIE)?.value;
  if (!raw) return null;

  try {
    const service = createServiceClient();
    const { data } = await service
      .from("student_sessions")
      .select(
        "student_id, expires_at, students(id, admission_no, first_name, middle_name, last_name, full_name, gender, date_of_birth, class_level, status, guardian_name, guardian_phone, guardian_email, address, blood_group, allergies, photo_path, created_at, updated_at)",
      )
      .eq("token_hash", hashToken(raw))
      .gt("expires_at", new Date().toISOString())
      .maybeSingle();

    const student = (data as { students?: StudentRecord } | null)?.students;
    // Suspended and withdrawn students lose portal access immediately.
    if (!student || student.status !== "active") return null;
    return student;
  } catch {
    return null;
  }
}

export async function endStudentSession() {
  const raw = cookies().get(STUDENT_COOKIE)?.value;
  if (raw) {
    try {
      const service = createServiceClient();
      await service.from("student_sessions").delete().eq("token_hash", hashToken(raw));
    } catch {
      // Cookie is cleared below regardless.
    }
  }
  cookies().delete(STUDENT_COOKIE);
}

/* ------------------------------ Class helpers ---------------------------- */

export function studentName(student: { first_name: string; middle_name?: string | null; last_name: string }) {
  return [student.first_name, student.middle_name, student.last_name].filter(Boolean).join(" ");
}

export async function getParentChildren(supabase: ReturnType<typeof createClient>, parentId: string) {
  const { data } = await supabase
    .from("student_parents")
    .select(
      "relationship, students(id, admission_no, first_name, middle_name, last_name, full_name, class_level, status, photo_path, gender, date_of_birth, guardian_name, guardian_phone, blood_group)",
    )
    .eq("parent_id", parentId)
    .order("student_id");

  return (data ?? [])
    .map((row) => row.students as unknown as StudentRecord)
    .filter((student): student is StudentRecord => Boolean(student) && student.status === "active");
}

export async function getTeacherStudents(
  supabase: ReturnType<typeof createClient>,
  classes: string[],
) {
  if (classes.length === 0) return [] as StudentRecord[];
  const { data } = await supabase
    .from("students")
    .select(
      "id, admission_no, first_name, middle_name, last_name, full_name, class_level, status, photo_path, gender, date_of_birth",
    )
    .in("class_level", classes)
    .eq("status", "active")
    .order("class_level")
    .order("last_name");

  return (data ?? []) as StudentRecord[];
}

/* ----------------------------- Result summary ---------------------------- */

/** Overall position and averages for one student in one term. */
export async function getTermSummary(
  studentId: string,
  session: string,
  term: string,
  classLevel: string,
): Promise<TermSummary | null> {
  try {
    const service = createServiceClient();

    // Result rows carry the class the student was in that term. Using the
    // current class breaks position/average for every session before promotion.
    const { data: classRow } = await service
      .from("results")
      .select("class_level")
      .eq("student_id", studentId)
      .eq("session", session)
      .eq("term", term)
      .limit(1)
      .maybeSingle();
    const effectiveClass = (classRow?.class_level as string | undefined) ?? classLevel;

    const { data } = await service
      .from("results")
      .select("student_id, total")
      .eq("session", session)
      .eq("term", term)
      .eq("class_level", effectiveClass)
      .eq("status", "published");

    if (!data || data.length === 0) return null;

    const byStudent = new Map<string, { total: number; subjects: number }>();
    for (const row of data) {
      const id = row.student_id as string;
      const current = byStudent.get(id) ?? { total: 0, subjects: 0 };
      current.total += Number(row.total ?? 0);
      current.subjects += 1;
      byStudent.set(id, current);
    }

    const ranked = Array.from(byStudent.entries())
      .map(([id, value]) => ({
        id,
        total: value.total,
        average: value.total / Math.max(1, value.subjects),
        subjects: value.subjects,
      }))
      .sort((a, b) => b.total - a.total);

    const own = ranked.find((r) => r.id === studentId);
    if (!own) return null;

    const classAverage =
      ranked.reduce((sum, r) => sum + r.average, 0) / Math.max(1, ranked.length);

    return {
      total: own.total,
      average: own.average,
      subjects: own.subjects,
      position: ranked.findIndex((r) => r.id === studentId) + 1,
      classSize: ranked.length,
      classAverage,
    };
  } catch {
    return null;
  }
}
