"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/portal";
import { str } from "@/lib/forms";
import { CLASS_LEVELS } from "@/lib/results";

export type AccountActionState = { ok: boolean; message: string; id?: string };

function notAdmin(): AccountActionState {
  return { ok: false, message: "Not authorised." };
}

function serviceOrError(): { service: ReturnType<typeof createServiceClient> } | { error: AccountActionState } {
  try {
    return { service: createServiceClient() };
  } catch {
    return {
      error: {
        ok: false,
        message:
          "The service-role key is not configured on the server, so accounts cannot be created from here.",
      },
    };
  }
}

function validEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function friendlyAuthError(message: string): string {
  if (/already registered|already been registered|exists/i.test(message)) {
    return "An account with that email already exists. Use a different email or reset its password.";
  }
  return message;
}

/* -------------------------------- Parents -------------------------------- */

export async function createParentAccount(formData: FormData): Promise<AccountActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const fullName = str(formData, "full_name", 120);
  const email = str(formData, "email", 200).toLowerCase();
  const password = str(formData, "password", 200);
  const phone = str(formData, "phone", 40);
  const studentId = str(formData, "student_id", 60);
  const relationship = str(formData, "relationship", 40) || "Parent";

  if (!fullName) return { ok: false, message: "Enter the parent's full name." };
  if (!validEmail(email)) return { ok: false, message: "Enter a valid email address." };
  if (password.length < 8) {
    return { ok: false, message: "The temporary password must be at least 8 characters." };
  }

  const made = serviceOrError();
  if ("error" in made) return made.error;
  const { service } = made;

  const { data: created, error } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role: "parent" },
  });
  if (error || !created.user) {
    return { ok: false, message: friendlyAuthError(error?.message ?? "Could not create the account.") };
  }

  const { error: profileError } = await service.from("parents").insert({
    user_id: created.user.id,
    full_name: fullName,
    email,
    phone: phone || null,
  });
  if (profileError) {
    await service.auth.admin.deleteUser(created.user.id);
    return { ok: false, message: "Could not create the parent profile. Please try again." };
  }

  if (studentId) {
    const { error: linkError } = await service.from("student_parents").insert({
      student_id: studentId,
      parent_id: created.user.id,
      relationship,
    });
    if (linkError) {
      return {
        ok: true,
        message: "Parent account created, but the child could not be linked. Link them from the parent's row.",
        id: created.user.id,
      };
    }
  }

  revalidatePath("/admin/parents");
  return {
    ok: true,
    message: `${fullName}'s parent account is ready. Give them the email and temporary password privately.`,
    id: created.user.id,
  };
}

export async function linkChildToParent(
  parentId: string,
  formData: FormData,
): Promise<AccountActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();
  const studentId = str(formData, "student_id", 60);
  const relationship = str(formData, "relationship", 40) || "Parent";
  if (!studentId) return { ok: false, message: "Choose a student." };

  const { error } = await createClient()
    .from("student_parents")
    .insert({ student_id: studentId, parent_id: parentId, relationship });
  if (error) {
    if (error.code === "23505") return { ok: false, message: "That child is already linked." };
    return { ok: false, message: "Could not link the child. Please try again." };
  }
  revalidatePath("/admin/parents");
  return { ok: true, message: "Child linked." };
}

export async function unlinkChildFromParent(
  parentId: string,
  studentId: string,
): Promise<AccountActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();
  const { error } = await createClient()
    .from("student_parents")
    .delete()
    .eq("parent_id", parentId)
    .eq("student_id", studentId);
  if (error) return { ok: false, message: "Could not unlink the child. Please try again." };
  revalidatePath("/admin/parents");
  revalidatePath(`/admin/students/${studentId}`);
  return { ok: true, message: "Child unlinked." };
}

export async function resetAccountPassword(
  userId: string,
  formData: FormData,
): Promise<AccountActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();
  const password = formData.get("password");
  const next = typeof password === "string" ? password : "";
  if (next.length < 8) {
    return { ok: false, message: "The new password must be at least 8 characters." };
  }
  const made = serviceOrError();
  if ("error" in made) return made.error;
  const { service } = made;

  // Only portal accounts can be reset here. Administrator accounts are
  // managed from Admin Users, never through a row-supplied id.
  const { data: adminRow } = await service
    .from("admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (adminRow) {
    return { ok: false, message: "Administrator accounts cannot be reset here." };
  }
  const [{ data: parent }, { data: teacher }] = await Promise.all([
    service.from("parents").select("user_id").eq("user_id", userId).maybeSingle(),
    service.from("teachers").select("user_id").eq("user_id", userId).maybeSingle(),
  ]);
  if (!parent && !teacher) {
    return { ok: false, message: "That account is not a parent or teacher account." };
  }

  const { error } = await service.auth.admin.updateUserById(userId, { password: next });
  if (error) return { ok: false, message: "Could not reset the password. Please try again." };
  return { ok: true, message: "Password reset. Give the new password to the account holder privately." };
}

export async function setParentStatus(
  parentId: string,
  status: "active" | "blocked",
): Promise<AccountActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();
  if (status !== "active" && status !== "blocked") {
    return { ok: false, message: "Unknown status." };
  }

  const { error } = await createClient()
    .from("parents")
    .update({ status })
    .eq("user_id", parentId);
  if (error) return { ok: false, message: "Could not update access. Please try again." };

  revalidatePath("/admin/parents");
  revalidatePath("/parent");
  return {
    ok: true,
    message:
      status === "blocked"
        ? "Parent blocked. They can no longer sign in or see their children."
        : "Parent access restored.",
  };
}

/* -------------------------------- Teachers ------------------------------- */

export async function createTeacherAccount(formData: FormData): Promise<AccountActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const fullName = str(formData, "full_name", 120);
  const email = str(formData, "email", 200).toLowerCase();
  const password = str(formData, "password", 200);
  const phone = str(formData, "phone", 40);
  const title = str(formData, "title", 80);
  const classes = formData
    .getAll("classes")
    .filter((v): v is string => typeof v === "string")
    .filter((v) => (CLASS_LEVELS as readonly string[]).includes(v));

  if (!fullName) return { ok: false, message: "Enter the teacher's full name." };
  if (!validEmail(email)) return { ok: false, message: "Enter a valid email address." };
  if (password.length < 8) {
    return { ok: false, message: "The temporary password must be at least 8 characters." };
  }
  if (classes.length === 0) {
    return { ok: false, message: "Assign at least one class. Teachers can only enter results for their classes." };
  }

  const made = serviceOrError();
  if ("error" in made) return made.error;
  const { service } = made;

  const { data: created, error } = await service.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role: "teacher" },
  });
  if (error || !created.user) {
    return { ok: false, message: friendlyAuthError(error?.message ?? "Could not create the account.") };
  }

  const { error: profileError } = await service.from("teachers").insert({
    user_id: created.user.id,
    full_name: fullName,
    email,
    phone: phone || null,
    title: title || null,
  });
  if (profileError) {
    await service.auth.admin.deleteUser(created.user.id);
    return { ok: false, message: "Could not create the teacher profile. Please try again." };
  }

  const { error: classError } = await service.from("teacher_classes").insert(
    classes.map((classLevel) => ({ teacher_id: created.user.id, class_level: classLevel })),
  );
  if (classError) {
    return {
      ok: true,
      message: "Teacher account created, but classes could not be saved. Edit the classes on their row.",
      id: created.user.id,
    };
  }

  revalidatePath("/admin/teachers");
  return {
    ok: true,
    message: `${fullName}'s teacher dashboard is ready for ${classes.join(", ")}.`,
    id: created.user.id,
  };
}

export async function saveTeacherClasses(
  teacherId: string,
  formData: FormData,
): Promise<AccountActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const classes = formData
    .getAll("classes")
    .filter((v): v is string => typeof v === "string")
    .filter((v) => (CLASS_LEVELS as readonly string[]).includes(v));

  const supabase = createClient();

  // Add the new assignments first, then remove the ones no longer selected.
  // Deleting first meant a failed insert left the teacher with no classes.
  if (classes.length > 0) {
    const { error: insertError } = await supabase.from("teacher_classes").upsert(
      classes.map((classLevel) => ({ teacher_id: teacherId, class_level: classLevel })),
      { onConflict: "teacher_id,class_level", ignoreDuplicates: true },
    );
    if (insertError) {
      return { ok: false, message: "Could not update classes. Please try again." };
    }
  }

  const { data: current, error: readError } = await supabase
    .from("teacher_classes")
    .select("class_level")
    .eq("teacher_id", teacherId);
  if (readError) return { ok: false, message: "Could not update classes. Please try again." };

  const stale = (current ?? [])
    .map((row) => row.class_level as string)
    .filter((level) => !classes.includes(level));
  if (stale.length > 0) {
    const { error: deleteError } = await supabase
      .from("teacher_classes")
      .delete()
      .eq("teacher_id", teacherId)
      .in("class_level", stale);
    if (deleteError) return { ok: false, message: "Could not update classes. Please try again." };
  }

  revalidatePath("/admin/teachers");
  return { ok: true, message: "Class assignments updated." };
}

export async function setTeacherStatus(
  teacherId: string,
  status: "active" | "suspended" | "withdrawn",
): Promise<AccountActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();
  if (!["active", "suspended", "withdrawn"].includes(status)) {
    return { ok: false, message: "Unknown status." };
  }

  const { error } = await createClient()
    .from("teachers")
    .update({ status })
    .eq("user_id", teacherId);
  if (error) return { ok: false, message: "Could not update access. Please try again." };

  revalidatePath("/admin/teachers");
  revalidatePath("/teacher");
  return {
    ok: true,
    message:
      status === "active"
        ? "Teacher access restored."
        : `Teacher marked ${status}. They cannot sign in or open the portal until restored.`,
  };
}

export async function promoteTeacherClasses(
  teacherId: string,
): Promise<AccountActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();

  const supabase = createClient();
  const { data: rows, error } = await supabase
    .from("teacher_classes")
    .select("class_level")
    .eq("teacher_id", teacherId);
  if (error) return { ok: false, message: "Could not read the teacher's classes. Please try again." };

  const next: string[] = [];
  for (const row of rows ?? []) {
    const index = (CLASS_LEVELS as readonly string[]).indexOf(row.class_level as string);
    if (index === -1 || index === CLASS_LEVELS.length - 1) continue;
    const level = CLASS_LEVELS[index + 1];
    if (!next.includes(level)) next.push(level);
  }

  // SS 3 (and unknown classes) have nowhere to move. Return before touching
  // the rows: deleting first stripped the teacher of every class.
  if (next.length === 0) {
    return { ok: true, message: "No class to move up — SS 3 is the final class." };
  }

  const { error: insertError } = await supabase.from("teacher_classes").upsert(
    next.map((classLevel) => ({ teacher_id: teacherId, class_level: classLevel })),
    { onConflict: "teacher_id,class_level", ignoreDuplicates: true },
  );
  if (insertError) {
    return { ok: false, message: "Could not update classes. Please try again." };
  }

  const stale = (rows ?? [])
    .map((row) => row.class_level as string)
    .filter((level) => !next.includes(level));
  if (stale.length > 0) {
    const { error: deleteError } = await supabase
      .from("teacher_classes")
      .delete()
      .eq("teacher_id", teacherId)
      .in("class_level", stale);
    if (deleteError) {
      return {
        ok: false,
        message: "The new classes were added, but the old ones could not be removed. Save classes to correct it.",
      };
    }
  }

  revalidatePath("/admin/teachers");
  return {
    ok: true,
    message:
      next.length > 0
        ? `Classes moved up to ${next.join(", ")}.`
        : "No class to move up — SS 3 is the final class.",
  };
}

/* ------------------------- Delete portal accounts ------------------------ */

export async function deletePortalAccount(
  userId: string,
  role: "parent" | "teacher",
): Promise<AccountActionState> {
  const { user, isAdmin } = await requireAdmin();
  if (!isAdmin) return notAdmin();
  if (!userId) return { ok: false, message: "Choose an account to delete." };
  if (user?.id === userId) {
    return { ok: false, message: "You cannot delete your own account." };
  }

  const made = serviceOrError();
  if ("error" in made) return made.error;
  const { service } = made;

  // Never let a row-supplied id delete an administrator: admins.user_id
  // cascades from auth.users, so that would remove admin access.
  const { data: adminRow } = await service
    .from("admins")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (adminRow) {
    return {
      ok: false,
      message: "That account is an administrator. Remove administrator access first.",
    };
  }

  const { data: profile } = await service
    .from(role === "parent" ? "parents" : "teachers")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (!profile) {
    return { ok: false, message: `That account is not a ${role} account.` };
  }

  const { error } = await service.auth.admin.deleteUser(userId);
  if (error) return { ok: false, message: "Could not delete the account. Please try again." };

  revalidatePath(role === "parent" ? "/admin/parents" : "/admin/teachers");
  return { ok: true, message: `The ${role} account was deleted.` };
}
