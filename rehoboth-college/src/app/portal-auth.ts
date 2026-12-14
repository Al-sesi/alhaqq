"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { str } from "@/lib/forms";
import { rateLimit, clientIp } from "@/lib/ratelimit";
import { startStudentSession, endStudentSession, createServiceClient } from "@/lib/portal";

export type PortalLoginState = { error?: string };

/** Passwords must reach Supabase exactly as typed — never trimmed or sliced. */
function rawPassword(formData: FormData): string {
  const value = formData.get("password");
  return typeof value === "string" ? value : "";
}

/** Parent sign-in. The account must also have a row in public.parents. */
export async function parentSignIn(formData: FormData): Promise<PortalLoginState> {
  const email = str(formData, "email", 200).toLowerCase();
  const password = rawPassword(formData);
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "Invalid email or password." };

  const { data: parent } = await supabase
    .from("parents")
    .select("user_id, status")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!parent) {
    await supabase.auth.signOut();
    return { error: "This account is not registered as a parent. Contact the school office." };
  }

  if (parent.status !== "active") {
    await supabase.auth.signOut();
    return {
      error: "This parent account has been blocked by the school. Contact the school office.",
    };
  }

  redirect("/parent");
}

/** Teacher sign-in. The account must also have a row in public.teachers. */
export async function teacherSignIn(formData: FormData): Promise<PortalLoginState> {
  const email = str(formData, "email", 200).toLowerCase();
  const password = rawPassword(formData);
  if (!email || !password) return { error: "Enter your email and password." };

  const supabase = createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "Invalid email or password." };

  const { data: teacher } = await supabase
    .from("teachers")
    .select("user_id, status")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (!teacher) {
    await supabase.auth.signOut();
    return { error: "This account is not registered as a teacher. Contact the school office." };
  }

  if (teacher.status !== "active") {
    await supabase.auth.signOut();
    return {
      error: `This teacher account is ${teacher.status}. Contact the school office if you think this is a mistake.`,
    };
  }

  redirect("/teacher");
}

export async function parentSignOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/parent/login");
}

export async function teacherSignOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/teacher/login");
}

/**
 * Student sign-in uses the admission number and school-issued PIN. A random
 * session token is stored in an httpOnly cookie; no Supabase auth user exists.
 */
export async function studentSignIn(formData: FormData): Promise<PortalLoginState> {
  const admission = str(formData, "admission_no", 40);
  const pin = str(formData, "pin", 20);
  if (!admission || !pin) return { error: "Enter your admission number and PIN." };

  const ip = clientIp(headers());
  const limit = await rateLimit(
    "student-login",
    `${ip}:${admission.toUpperCase()}`,
    8,
    600,
  );
  if (limit && !limit.ok) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfterSeconds / 60));
    return { error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.` };
  }

  let studentId: string | null = null;
  try {
    // The RPC is revoked from anon/authenticated, so it runs with the service key.
    const service = createServiceClient();
    const { data, error } = await service.rpc("verify_student_pin", {
      p_admission: admission,
      p_pin: pin,
    });
    if (error || !data) {
      return { error: "Admission number or PIN is incorrect. Ask the school office for help." };
    }
    studentId = data as string;
  } catch {
    return { error: "The student portal is unavailable right now. Try again later." };
  }

  try {
    await startStudentSession(studentId);
  } catch {
    return { error: "Could not start your session. Try again." };
  }
  redirect("/student");
}

export async function studentSignOut() {
  await endStudentSession();
  redirect("/student/login");
}
