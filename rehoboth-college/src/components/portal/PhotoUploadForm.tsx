"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { MAX_UPLOAD_BYTES } from "@/lib/utils";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

type ActionResult = { ok: boolean; message: string };
export type UploadTicket = {
  ok: boolean;
  message: string;
  path?: string;
  token?: string;
};

/**
 * Student passport photo capture / upload. The browser uploads the image
 * directly to Supabase Storage using a short-lived signed URL, which keeps
 * large photos away from the serverless request-size limit. A server action
 * then verifies access and attaches the path to the student record.
 */
export function PhotoUploadForm({
  prepare,
  confirm,
  currentUrl,
  studentName,
}: {
  prepare: (ext: string) => Promise<UploadTicket>;
  confirm: (path: string) => Promise<ActionResult>;
  currentUrl: string | null;
  studentName: string;
}) {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function pick(e: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    setMessage("");
    const chosen = e.target.files?.[0];
    if (!chosen) return;
    if (!ACCEPTED.includes(chosen.type)) {
      setError("Use a JPG, PNG or WebP photo.");
      e.target.value = "";
      return;
    }
    if (chosen.size > MAX_UPLOAD_BYTES) {
      setError("That photo is larger than 8MB. Please choose a smaller one.");
      e.target.value = "";
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!file) {
      setError("Take or choose a photo first.");
      return;
    }
    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";

    startTransition(async () => {
      try {
        const ticket = await prepare(ext);
        if (!ticket.ok || !ticket.path || !ticket.token) {
          setError(ticket.message || "Could not start the upload.");
          return;
        }

        const supabase = createClient();
        const { error: uploadError } = await supabase.storage
          .from("uploads")
          .uploadToSignedUrl(ticket.path, ticket.token, file, { contentType: file.type });
        if (uploadError) {
          setError("Upload failed. Please try again.");
          return;
        }

        const result = await confirm(ticket.path);
        if (!result.ok) {
          setError(result.message);
          return;
        }

        setMessage(result.message);
        setFile(null);
        if (preview) URL.revokeObjectURL(preview);
        setPreview(null);
        if (cameraRef.current) cameraRef.current.value = "";
        if (galleryRef.current) galleryRef.current.value = "";
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Upload failed. Please try again.");
      }
    });
  }

  const shown = preview ?? currentUrl;

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <div className="mx-auto w-40 shrink-0 sm:mx-0">
          <div className="aspect-[4/5] overflow-hidden rounded-xl bg-secondary-light ring-1 ring-primary/10">
            {shown ? (
              <Image
                src={shown}
                alt={`Photo of ${studentName}`}
                width={320}
                height={400}
                unoptimized={Boolean(preview)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-3 text-center">
                <span className="font-heading text-3xl font-bold text-primary/30">
                  {studentName.charAt(0).toUpperCase()}
                </span>
                <span className="text-[11px] text-primary/50">No photo yet</span>
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <p className="text-sm font-semibold text-primary">
            Take a fresh passport photograph
          </p>
          <ul className="list-disc space-y-1 pl-4 text-xs text-primary/60">
            <li>Face the light with a plain background.</li>
            <li>No hat, cap or dark glasses. Look straight at the camera.</li>
            <li>JPG, PNG or WebP, up to 8MB. Only this photo is needed — every other card detail is filled by the school.</li>
          </ul>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="btn-primary !px-4 !py-2"
              disabled={pending}
            >
              Take a photo
            </button>
            <button
              type="button"
              onClick={() => galleryRef.current?.click()}
              className="btn-outline !px-4 !py-2"
              disabled={pending}
            >
              Choose from gallery
            </button>
          </div>

          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="user"
            onChange={pick}
            className="hidden"
            aria-label="Take a photo with the camera"
          />
          <input
            ref={galleryRef}
            type="file"
            accept={ACCEPTED.join(",")}
            onChange={pick}
            className="hidden"
            aria-label="Choose a photo from the device"
          />

          {file ? (
            <p className="text-xs text-primary/60">
              Selected: <span className="font-semibold text-primary">{file.name}</span>
            </p>
          ) : null}
        </div>
      </div>

      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      {message ? (
        <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700" role="status">
          {message}
        </p>
      ) : null}

      <button type="submit" disabled={pending || !file} className="btn-primary disabled:opacity-60">
        {pending ? "Uploading…" : currentUrl ? "Replace photo" : "Save photo"}
      </button>
    </form>
  );
}
