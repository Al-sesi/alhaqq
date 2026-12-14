"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/portal";
import { CLASS_LEVELS } from "@/lib/results";
import { str } from "@/lib/forms";

export type PortalActionState = { ok: boolean; message: string; id?: string };
export type PhotoTicket = {
  ok: boolean;
  message: string;
  path?: string;
  token?: string;
};

const STUDENT_STATUSES = ["active", "graduated", "withdrawn", "suspended"];
const PHOTO_EXTS = ["jpg", "png", "webp"] as const;

function notAdmin(): PortalActionState {
  return { ok: false, message: "Not authorised." };
}

/* ------------------------------- Students -------------------------------- */

export async function saveStudent(
  id: string | null,
  formData: FormData,
): Promise<PortalActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const admissionNo = str(formData, "admission_no", 40).toUpperCase();
  const firstName = str(formData, "first_name", 80);
  const lastName = str(formData, "last_name", 80);
  const classLevel = str(formData, "class_level", 20);

  if (!firstName || !lastName) {
    return { ok: false, message: "First name and surname are required." };
  }
  if (!(CLASS_LEVELS as readonly string[]).includes(classLevel)) {
    return { ok: false, message: "Choose a valid class." };
  }

  const status = str(formData, "status", 20) || "active";
  const gender = str(formData, "gender", 20);

  const record: Record<string, unknown> = {
    first_name: firstName,
    middle_name: str(formData, "middle_name", 80) || null,
    last_name: lastName,
    gender: gender || null,
    date_of_birth: str(formData, "date_of_birth", 10) || null,
    class_level: classLevel,
    status: STUDENT_STATUSES.includes(status) ? status : "active",
    guardian_name: str(formData, "guardian_name", 120) || null,
    guardian_phone: str(formData, "guardian_phone", 40) || null,
    guardian_email: str(formData, "guardian_email", 200).toLowerCase() || null,
    address: str(formData, "address", 400) || null,
    blood_group: str(formData, "blood_group", 10) || null,
    allergies: str(formData, "allergies", 400) || null,
  };

  // Leave the number blank and the database generates the next unique one.
  // On an edit, a blank field keeps the number the student already has.
  if (admissionNo) record.admission_no = admissionNo;

  const { data, error } = id
    ? await supabase
        .from("students")
        .update(record)
        .eq("id", id)
        .select("id, admission_no")
        .single()
    : await supabase
        .from("students")
        .insert(record)
        .select("id, admission_no")
        .single();

  if (error) {
    if (error.code === "23505") {
      return {
        ok: false,
        message:
          "That admission number is already in use. Leave the field blank to let the system generate one.",
      };
    }
    return { ok: false, message: "Could not save the student. Please try again." };
  }

  // A student who is no longer active must lose any open student portal session.
  if (record.status !== "active" && data?.id) {
    try {
      await createServiceClient()
        .from("student_sessions")
        .delete()
        .eq("student_id", data.id);
    } catch {
      // The guard in getStudentSession still rejects non-active students.
    }
  }

  revalidatePath("/admin/students");
  if (data?.id) revalidatePath(`/admin/students/${data.id}`);
  revalidatePath("/parent");
  revalidatePath("/student");

  return {
    ok: true,
    message: id
      ? "Student details saved."
      : `Student added.${data?.admission_no ? ` Admission number: ${data.admission_no}.` : ""}`,
    id: data?.id,
  };
}

/**
 * Step 1 of the admin photo upload: hand the browser a short-lived signed
 * upload URL so an 8MB photo goes straight to Supabase Storage instead of
 * through the serverless function (which caps request bodies at ~4.5MB).
 */
export async function prepareStudentPhotoUpload(
  studentId: string,
  ext: string,
): Promise<PhotoTicket> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { ok: false, message: "Not authorised." };

  if (!(PHOTO_EXTS as readonly string[]).includes(ext)) {
    return { ok: false, message: "Use a JPG, PNG or WebP photo." };
  }

  const { data: student } = await supabase
    .from("students")
    .select("id")
    .eq("id", studentId)
    .maybeSingle();
  if (!student) return { ok: false, message: "Student not found." };

  let service: ReturnType<typeof createServiceClient>;
  try {
    service = createServiceClient();
  } catch {
    return { ok: false, message: "Photo upload is not configured on the server." };
  }

  const path = `students/${studentId}/photo-${Date.now()}.${ext}`;
  const { data, error } = await service.storage
    .from("uploads")
    .createSignedUploadUrl(path);
  if (error || !data) {
    return {
      ok: false,
      message: `Could not start the upload: ${error?.message ?? "unknown error"}`,
    };
  }
  return { ok: true, message: "Ready", path: data.path, token: data.token };
}

/** Step 2: verify the uploaded object belongs to this student, then attach it. */
export async function attachStudentPhoto(
  studentId: string,
  path: string,
): Promise<PortalActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const prefix = `students/${studentId}/photo-`;
  if (!path.startsWith(prefix) || !/\.(jpg|png|webp)$/i.test(path)) {
    return { ok: false, message: "That photo does not belong to this student." };
  }

  const { data: student } = await supabase
    .from("students")
    .select("id, photo_path")
    .eq("id", studentId)
    .maybeSingle();
  if (!student) return { ok: false, message: "Student not found." };

  let service: ReturnType<typeof createServiceClient>;
  try {
    service = createServiceClient();
  } catch {
    return { ok: false, message: "Photo upload is not configured on the server." };
  }

  const { error } = await supabase
    .from("students")
    .update({ photo_path: path })
    .eq("id", studentId);
  if (error) return { ok: false, message: "Could not attach the photo. Please try again." };

  const old = student.photo_path as string | null;
  if (old && old !== path && old.startsWith(`students/${studentId}/`)) {
    await service.storage.from("uploads").remove([old]);
  }

  revalidatePath(`/admin/students/${studentId}`);
  revalidatePath("/admin/students");
  revalidatePath("/student");
  revalidatePath("/parent");
  revalidatePath("/parent/id-card");
  return { ok: true, message: "Photo saved." };
}

export async function setStudentPin(
  studentId: string,
  formData: FormData,
): Promise<PortalActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const pin = str(formData, "pin", 20);
  const confirm = str(formData, "pin_confirm", 20);
  if (!/^[0-9]{4,12}$/.test(pin)) {
    return { ok: false, message: "The PIN must be 4 to 12 digits." };
  }
  if (pin !== confirm) return { ok: false, message: "The two PINs do not match." };

  const { error } = await supabase.rpc("set_student_pin", {
    p_student: studentId,
    p_pin: pin,
  });
  if (error) return { ok: false, message: "Could not set the PIN. Please try again." };

  revalidatePath(`/admin/students/${studentId}`);
  return { ok: true, message: "Portal PIN updated. Give it to the student privately." };
}

export async function clearStudentPin(studentId: string): Promise<PortalActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();
  const { error } = await supabase
    .from("students")
    .update({ portal_pin_hash: null })
    .eq("id", studentId);
  if (error) return { ok: false, message: "Could not clear the PIN. Please try again." };

  // A cleared PIN must also end any session opened with the old one.
  try {
    await createServiceClient()
      .from("student_sessions")
      .delete()
      .eq("student_id", studentId);
  } catch {
    // The PIN is gone, so no new session can start; existing ones expire.
  }

  revalidatePath(`/admin/students/${studentId}`);
  return { ok: true, message: "PIN cleared and signed out everywhere. Set a new PIN to restore access." };
}

export async function linkParent(
  studentId: string,
  formData: FormData,
): Promise<PortalActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const parentId = str(formData, "parent_id", 60);
  if (!parentId) return { ok: false, message: "Choose a parent account." };
  const relationship = str(formData, "relationship", 40) || "Parent";

  const { error } = await supabase.from("student_parents").insert({
    student_id: studentId,
    parent_id: parentId,
    relationship,
  });
  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "That parent is already linked to this student." };
    }
    return { ok: false, message: "Could not link the parent. Please try again." };
  }

  revalidatePath(`/admin/students/${studentId}`);
  revalidatePath("/admin/parents");
  return { ok: true, message: "Parent linked." };
}

export async function unlinkParent(
  studentId: string,
  parentId: string,
): Promise<PortalActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();
  const { error } = await supabase
    .from("student_parents")
    .delete()
    .eq("student_id", studentId)
    .eq("parent_id", parentId);
  if (error) return { ok: false, message: "Could not unlink the parent. Please try again." };
  revalidatePath(`/admin/students/${studentId}`);
  revalidatePath("/admin/parents");
  return { ok: true, message: "Parent unlinked." };
}

/* --------------------------- Parent feedback ------------------------------ */

const FEEDBACK_STATUSES = ["new", "reviewing", "resolved"] as const;

export async function replyToFeedback(
  id: string,
  formData: FormData,
): Promise<PortalActionState> {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin || !user) return notAdmin();

  const statusRaw = str(formData, "status", 20);
  const status = (FEEDBACK_STATUSES as readonly string[]).includes(statusRaw)
    ? statusRaw
    : "resolved";
  const reply = str(formData, "reply", 2000);

  const update: Record<string, unknown> = { status };
  if (reply) {
    update.reply = reply;
    update.replied_at = new Date().toISOString();
    update.replied_by = user.id;
  }

  const { error } = await supabase.from("parent_feedback").update(update).eq("id", id);
  if (error) return { ok: false, message: "Could not save the reply. Please try again." };

  revalidatePath("/admin/feedback");
  revalidatePath("/parent");
  return {
    ok: true,
    message: reply ? "Reply saved. The parent sees it in their portal." : "Status updated.",
  };
}
