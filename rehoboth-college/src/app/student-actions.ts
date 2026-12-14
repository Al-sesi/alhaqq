"use server";

import { revalidatePath } from "next/cache";
import { getStudentSession, createServiceClient } from "@/lib/portal";

export type StudentActionState = { ok: boolean; message: string };
export type StudentPhotoTicket = {
  ok: boolean;
  message: string;
  path?: string;
  token?: string;
};

const PHOTO_EXTS = ["jpg", "png", "webp"] as const;

/**
 * Step 1: a signed-in student asks for a signed upload URL. The photo itself
 * goes straight from the browser to Supabase Storage, bypassing the
 * serverless request-body limit.
 */
export async function prepareMyPhotoUpload(
  ext: string,
): Promise<StudentPhotoTicket> {
  const student = await getStudentSession();
  if (!student) return { ok: false, message: "Your session has expired. Sign in again." };

  if (!(PHOTO_EXTS as readonly string[]).includes(ext)) {
    return { ok: false, message: "Use a JPG, PNG or WebP photo." };
  }

  let service: ReturnType<typeof createServiceClient>;
  try {
    service = createServiceClient();
  } catch {
    return { ok: false, message: "Photo upload is not configured on the server." };
  }

  const path = `students/${student.id}/photo-${Date.now()}.${ext}`;
  const { data, error } = await service.storage
    .from("uploads")
    .createSignedUploadUrl(path);
  if (error || !data) {
    return {
      ok: false,
      message: "Could not start the upload. Please try again.",
    };
  }
  return { ok: true, message: "Ready", path: data.path, token: data.token };
}

/** Step 2: verify the uploaded object is in this student's folder, then attach it. */
export async function confirmMyPhoto(path: string): Promise<StudentActionState> {
  const student = await getStudentSession();
  if (!student) return { ok: false, message: "Your session has expired. Sign in again." };

  const prefix = `students/${student.id}/photo-`;
  if (!path.startsWith(prefix) || !/\.(jpg|png|webp)$/i.test(path)) {
    return { ok: false, message: "That photo could not be attached." };
  }

  let service: ReturnType<typeof createServiceClient>;
  try {
    service = createServiceClient();
  } catch {
    return { ok: false, message: "Photo upload is not configured on the server." };
  }

  const { data: current } = await service
    .from("students")
    .select("photo_path")
    .eq("id", student.id)
    .maybeSingle();

  const { error } = await service
    .from("students")
    .update({ photo_path: path })
    .eq("id", student.id);
  if (error) return { ok: false, message: "Could not attach the photo. Please try again." };

  const old = current?.photo_path as string | null | undefined;
  if (old && old !== path && old.startsWith(`students/${student.id}/`)) {
    await service.storage.from("uploads").remove([old]);
  }

  revalidatePath("/student");
  revalidatePath("/parent");
  revalidatePath("/parent/id-card");
  return { ok: true, message: "Photo saved. Your ID card and report sheet now show it." };
}
