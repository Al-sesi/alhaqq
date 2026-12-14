"use server";

import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { rateLimit, clientIp } from "@/lib/ratelimit";
import { spamCheck, str } from "@/lib/forms";
import { sendAlert, formatRecord } from "@/lib/alert";

export type FormResult =
  | { ok: true; reference?: string }
  | { ok: false; error: string };

const RATE_LIMIT = 5;
const RATE_WINDOW = 3600; // per hour, per IP

function configured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && key && !url.includes("YOUR-PROJECT"));
}

type GuardResult =
  | { supabase: ReturnType<typeof createClient> }
  | { ok: false; error: string };

async function guard(bucket: string, formData: FormData): Promise<GuardResult> {
  if (!configured()) {
    return {
      ok: false,
      error: "The form is not configured yet. Please contact the school directly.",
    };
  }
  // Anti-spam: silently accept-looking rejection handled by caller.
  if (!spamCheck(formData).ok) {
    return { ok: false, error: "spam" };
  }
  const rl = await rateLimit(bucket, clientIp(headers()), RATE_LIMIT, RATE_WINDOW);
  if (rl && !rl.ok) {
    return {
      ok: false,
      error: `Too many submissions. Please try again in about ${Math.ceil(rl.retryAfterSeconds / 60)} minutes.`,
    };
  }
  return { supabase: createClient() };
}

/** Contact / general enquiry form. */
export async function submitEnquiry(formData: FormData): Promise<FormResult> {
  const g = await guard("contact", formData);
  if (!("supabase" in g)) return g.error === "spam" ? { ok: true } : g;

  const record = {
    name: str(formData, "name", 200),
    email: str(formData, "email", 200),
    phone: str(formData, "phone", 50),
    subject: str(formData, "subject", 200),
    message: str(formData, "message", 4000),
    page: str(formData, "page", 300),
  };
  if (!record.name || !record.message) {
    return { ok: false, error: "Please provide your name and message." };
  }

  const { error } = await g.supabase.from("enquiries").insert(record);
  if (error) return { ok: false, error: "Submission failed. Please try again." };

  await sendAlert(
    `Website enquiry from ${record.name}`,
    formatRecord({ Subject: record.subject, ...record }),
  );
  return { ok: true };
}

/** Online admission application (multi-step form's final submit). */
export async function submitAdmission(formData: FormData): Promise<FormResult> {
  const g = await guard("admission", formData);
  if (!("supabase" in g)) return g.error === "spam" ? { ok: true } : g;

  const filePath = str(formData, "file_path", 500);
  if (filePath && !/^form-uploads\/[\w.-]+$/.test(filePath)) {
    return { ok: false, error: "Invalid attachment." };
  }

  const reference = `RC-${new Date().getFullYear()}-${Math.random()
    .toString(36)
    .slice(2, 8)
    .toUpperCase()}`;

  const record = {
    reference,
    child_name: str(formData, "child_name", 200),
    class_level: str(formData, "class_level", 50),
    date_of_birth: str(formData, "date_of_birth", 20) || null,
    parent_name: str(formData, "parent_name", 200),
    phone: str(formData, "phone", 50),
    email: str(formData, "email", 200),
    address: str(formData, "address", 500),
    previous_school: str(formData, "previous_school", 200),
    message: str(formData, "message", 4000),
    file_path: filePath || null,
  };
  if (!record.child_name || !record.class_level || !record.parent_name || !record.phone) {
    return { ok: false, error: "Required fields are missing." };
  }

  const { error } = await g.supabase.from("admission_applications").insert(record);
  if (error) {
    return { ok: false, error: "Could not save your application. Please try again." };
  }

  await sendAlert(
    `New admission application ${reference}`,
    formatRecord(record),
  );
  return { ok: true, reference };
}

/** Job application (with CV path uploaded separately to form-uploads/). */
export async function submitJobApplication(formData: FormData): Promise<FormResult> {
  const g = await guard("jobs", formData);
  if (!("supabase" in g)) return g.error === "spam" ? { ok: true } : g;

  const cvPath = str(formData, "cv_path", 500);
  if (cvPath && !/^form-uploads\/[\w.-]+$/.test(cvPath)) {
    return { ok: false, error: "Invalid CV file." };
  }

  const record = {
    career_id: str(formData, "career_id", 60) || null,
    career_title: str(formData, "career_title", 200),
    name: str(formData, "name", 200),
    email: str(formData, "email", 200),
    phone: str(formData, "phone", 50),
    cover_note: str(formData, "cover_note", 4000),
    cv_path: cvPath || null,
  };
  if (!record.name || !record.email || !record.phone) {
    return { ok: false, error: "Please provide your name, email and phone number." };
  }

  const { error } = await g.supabase.from("job_applications").insert(record);
  if (error) {
    return { ok: false, error: "Could not submit your application. Please try again." };
  }

  await sendAlert(
    `New job application — ${record.career_title || "General"}`,
    formatRecord(record),
  );
  return { ok: true };
}
