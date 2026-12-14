"use server";

import { revalidatePath } from "next/cache";
import { requireParent } from "@/lib/portal";
import { str } from "@/lib/forms";

export type ParentActionState = { ok: boolean; message: string };

/** A parent sends a complaint or review about one of their linked children. */
export async function submitParentFeedback(formData: FormData): Promise<ParentActionState> {
  const { supabase, parent } = await requireParent();
  if (!parent) return { ok: false, message: "Please sign in again." };
  if (parent.status !== "active") {
    return { ok: false, message: "This parent account is blocked. Contact the school office." };
  }

  const studentId = str(formData, "student_id", 60);
  const kindRaw = str(formData, "kind", 20);
  const kind = kindRaw === "review" ? "review" : "complaint";
  const category = str(formData, "category", 60);
  const subject = str(formData, "subject", 140);
  const message = str(formData, "message", 2000);
  const ratingRaw = str(formData, "rating", 5);

  if (!studentId) return { ok: false, message: "Choose your child." };
  if (!subject) return { ok: false, message: "Add a short subject." };
  if (!message) return { ok: false, message: "Write your message." };

  // RLS also enforces this, but check explicitly so the error is readable.
  const { data: link } = await supabase
    .from("student_parents")
    .select("student_id")
    .eq("parent_id", parent.user_id)
    .eq("student_id", studentId)
    .maybeSingle();
  if (!link) return { ok: false, message: "That child is not linked to your account." };

  let rating: number | null = null;
  if (kind === "review" && ratingRaw) {
    const n = Number(ratingRaw);
    if (Number.isInteger(n) && n >= 1 && n <= 5) rating = n;
  }

  const { error } = await supabase.from("parent_feedback").insert({
    parent_id: parent.user_id,
    student_id: studentId,
    kind,
    category: category || null,
    subject,
    message,
    rating,
    status: "new",
  });
  if (error) {
    return {
      ok: false,
      message:
        error.code === "42501" || /row-level security/i.test(error.message)
          ? "Your account cannot send messages right now. Contact the school office."
          : "Could not send your message. Please try again.",
    };
  }

  revalidatePath("/parent/feedback");
  revalidatePath("/admin/feedback");
  revalidatePath("/teacher/feedback");
  return {
    ok: true,
    message:
      kind === "review"
        ? "Review sent. The school's reply will appear below."
        : "Complaint sent. The school's reply will appear below.",
  };
}
