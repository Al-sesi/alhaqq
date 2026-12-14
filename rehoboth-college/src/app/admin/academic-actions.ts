"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/server";
import { str } from "@/lib/forms";
import { TERMS } from "@/lib/results";

export type AcademicActionState = { ok: boolean; message: string };

const SESSION_RE = /^\d{4}\/\d{4}$/;

function notAdmin(): AcademicActionState {
  return { ok: false, message: "Not authorised." };
}

function revalidateCalendar() {
  revalidatePath("/calendar");
  revalidatePath("/admin/calendar");
  revalidatePath("/admin", "layout");
  revalidatePath("/", "layout");
}

function validDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export async function createAcademicSession(formData: FormData): Promise<AcademicActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const name = str(formData, "name", 20);
  const startDate = str(formData, "start_date", 10);
  const endDate = str(formData, "end_date", 10);
  const makeCurrent = formData.get("make_current") === "on";

  if (!SESSION_RE.test(name)) {
    return { ok: false, message: "Write the session as two years, for example 2026/2027." };
  }
  if (!validDate(startDate) || !validDate(endDate)) {
    return { ok: false, message: "Choose a start date and an end date for the session." };
  }
  if (endDate <= startDate) {
    return { ok: false, message: "The end date must come after the start date." };
  }

  const { data, error } = await supabase
    .from("academic_sessions")
    .insert({ name, start_date: startDate, end_date: endDate, is_current: false })
    .select("id")
    .single();

  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "That session already exists." };
    }
    return { ok: false, message: "Could not create the session. Please try again." };
  }

  // Only clear the previous current session after the new row exists, so a
  // failed insert cannot leave the school without a current session.
  if (makeCurrent && data?.id) {
    await supabase
      .from("academic_sessions")
      .update({ is_current: false })
      .eq("is_current", true)
      .neq("id", data.id);
    const { error: currentError } = await supabase
      .from("academic_sessions")
      .update({ is_current: true })
      .eq("id", data.id);
    if (currentError) {
      return {
        ok: false,
        message: `${name} was created, but it could not be set as current. Set it from the list.`,
      };
    }
  }

  revalidateCalendar();
  return {
    ok: true,
    message: makeCurrent
      ? `${name} created and set as the current session. Add its term dates next.`
      : `${name} created. Add its term dates next.`,
  };
}

export async function saveAcademicTerm(
  sessionId: string,
  formData: FormData,
): Promise<AcademicActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const term = str(formData, "term", 10);
  const startDate = str(formData, "start_date", 10);
  const endDate = str(formData, "end_date", 10);

  if (!TERMS.some((t) => t.value === term)) {
    return { ok: false, message: "Choose a term." };
  }
  if (!validDate(startDate) || !validDate(endDate)) {
    return { ok: false, message: "Choose a start date and an end date for the term." };
  }
  if (endDate < startDate) {
    return { ok: false, message: "The term must end on or after it starts." };
  }

  const { error } = await supabase.from("academic_terms").upsert(
    { session_id: sessionId, term, start_date: startDate, end_date: endDate },
    { onConflict: "session_id,term" },
  );
  if (error) return { ok: false, message: "Could not save the term dates. Please try again." };

  revalidateCalendar();
  const label = TERMS.find((t) => t.value === term)?.label ?? term;
  return { ok: true, message: `${label} dates saved.` };
}

export async function deleteAcademicTerm(
  sessionId: string,
  termId: string,
): Promise<AcademicActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const { error } = await supabase
    .from("academic_terms")
    .delete()
    .eq("id", termId)
    .eq("session_id", sessionId);
  if (error) return { ok: false, message: "Could not remove the term. Please try again." };

  revalidateCalendar();
  return { ok: true, message: "Term removed." };
}

export async function setCurrentAcademicSession(
  sessionId: string,
): Promise<AcademicActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const { data: target, error: findError } = await supabase
    .from("academic_sessions")
    .select("id, name")
    .eq("id", sessionId)
    .maybeSingle();
  if (findError || !target) {
    return { ok: false, message: "That session no longer exists. Reload the page." };
  }

  const { error: clearError } = await supabase
    .from("academic_sessions")
    .update({ is_current: false })
    .eq("is_current", true);
  if (clearError) return { ok: false, message: "Could not update the current session. Please try again." };

  const { error } = await supabase
    .from("academic_sessions")
    .update({ is_current: true })
    .eq("id", sessionId);
  if (error) return { ok: false, message: "Could not update the current session. Please try again." };

  revalidateCalendar();
  return {
    ok: true,
    message: `${target.name} is now the current session. Students are promoted once its start date arrives.`,
  };
}

export async function deleteAcademicSession(sessionId: string): Promise<AcademicActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const { error } = await supabase.from("academic_sessions").delete().eq("id", sessionId);
  if (error) return { ok: false, message: "Could not delete the session. Please try again." };

  revalidateCalendar();
  return { ok: true, message: "Session deleted." };
}

export async function promoteStudentsNow(): Promise<AcademicActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const { data, error } = await supabase.rpc("promote_students_to_current_session");
  if (error) return { ok: false, message: "Promotion could not run. Please try again." };

  revalidatePath("/admin/students");
  revalidatePath("/admin/teachers");
  revalidatePath("/admin");
  const count = typeof data === "number" ? data : 0;
  return {
    ok: true,
    message:
      count === 0
        ? "No student needed promoting — either no session has started or every active student is already in it."
        : `${count} student${count === 1 ? "" : "s"} moved up to the next class.`,
  };
}
