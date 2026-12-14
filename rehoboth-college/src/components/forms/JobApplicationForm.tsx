"use client";

import { useRef, useState } from "react";
import { submitJobApplication } from "@/app/actions";
import { createClient } from "@/lib/supabase/client";
import { MAX_UPLOAD_BYTES, UPLOAD_ACCEPT } from "@/lib/utils";
import { SpamFields } from "./spamFields";
import { useFormTimer } from "./useFormTimer";

export function JobApplicationForm({
  careerId,
  careerTitle,
}: {
  careerId?: string;
  careerTitle?: string;
}) {
  const elapsedMs = useFormTimer();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileError, setFileError] = useState("");
  const cvRef = useRef<HTMLInputElement>(null);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError("");
    const f = e.target.files?.[0];
    if (f && f.size > MAX_UPLOAD_BYTES) {
      setFileError("CV is larger than 8MB. Please upload a smaller file.");
      e.target.value = "";
      setFileName("");
      return;
    }
    setFileName(f?.name ?? "");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const form = e.currentTarget;
      // Copy text fields only — never send the raw file to the server action.
      const fd = new FormData();
      new FormData(form).forEach((value, key) => {
        if (typeof value === "string") fd.set(key, value);
      });
      fd.set("form_elapsed_ms", String(elapsedMs()));
      if (careerId) fd.set("career_id", careerId);
      if (careerTitle) fd.set("career_title", careerTitle);

      const cv = cvRef.current?.files?.[0];
      if (cv) {
        const safeName = cv.name.replace(/[^\w.-]+/g, "_");
        const path = `form-uploads/${Date.now()}-${safeName}`;
        try {
          const supabase = createClient();
          const { error: upErr } = await supabase.storage
            .from("uploads")
            .upload(path, cv, { cacheControl: "3600", upsert: false });
          if (upErr) throw upErr;
        } catch {
          throw new Error("CV upload failed. Please try again, or submit without a CV.");
        }
        fd.set("cv_path", path);
      }

      const result = await submitJobApplication(fd);
      if (result.ok) {
        setSent(true);
        form.reset();
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div className="card border-l-4 border-l-green-600" role="status">
        <h2 className="text-xl font-bold text-primary">Application submitted</h2>
        <p className="mt-2 text-sm text-primary/70">
          Thank you. If your profile matches the role, the school will contact
          you using the details you provided.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card relative space-y-4">
      <SpamFields />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ja-name" className="label">Full name *</label>
          <input id="ja-name" name="name" required className="input" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="ja-phone" className="label">Phone *</label>
          <input id="ja-phone" name="phone" type="tel" required className="input" autoComplete="tel" />
        </div>
      </div>
      <div>
        <label htmlFor="ja-email" className="label">Email *</label>
        <input id="ja-email" name="email" type="email" required className="input" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="ja-note" className="label">Short cover note</label>
        <textarea id="ja-note" name="cover_note" rows={4} className="input" />
      </div>
      <div>
        <label htmlFor="ja-cv" className="label">
          CV / Résumé (optional, max 8MB — PDF, Word or image)
        </label>
        <input
          id="ja-cv"
          ref={cvRef}
          name="cv"
          type="file"
          accept={UPLOAD_ACCEPT}
          onChange={onFileChange}
          className="block w-full text-sm text-primary/70 file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-primary-dark"
        />
        {fileName ? <p className="mt-1 text-xs text-green-700">Attached: {fileName}</p> : null}
        {fileError ? <p className="mt-1 text-xs text-red-700" role="alert">{fileError}</p> : null}
      </div>
      {error ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>
      ) : null}
      <button type="submit" disabled={sending} className="btn-primary w-full disabled:opacity-60">
        {sending ? "Submitting…" : "Submit Application"}
      </button>
    </form>
  );
}
