"use client";

import { useRef, useState } from "react";
import { submitAdmission } from "@/app/actions";
import { createClient } from "@/lib/supabase/client";
import { waLink } from "@/lib/wa";
import { CLASS_LEVELS } from "@/lib/results";
import { MAX_UPLOAD_BYTES, UPLOAD_ACCEPT, cn } from "@/lib/utils";
import { SpamFields } from "./spamFields";
import { useFormTimer } from "./useFormTimer";

const steps = ["Child's Details", "Parent / Guardian", "Background & Upload", "Review & Submit"];

const classLevels = CLASS_LEVELS;

type Fields = {
  child_name: string;
  date_of_birth: string;
  class_level: string;
  parent_name: string;
  phone: string;
  email: string;
  address: string;
  previous_school: string;
  message: string;
};

const initial: Fields = {
  child_name: "",
  date_of_birth: "",
  class_level: "",
  parent_name: "",
  phone: "",
  email: "",
  address: "",
  previous_school: "",
  message: "",
};

export function AdmissionApplyForm({
  whatsapp,
  phone,
  schoolName,
}: {
  whatsapp: string;
  phone: string;
  schoolName: string;
}) {
  const elapsedMs = useFormTimer();
  const [step, setStep] = useState(0);
  const [fields, setFields] = useState<Fields>(initial);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const set = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setFields((f) => ({ ...f, [k]: e.target.value }));

  function validateStep(s: number): string {
    if (s === 0) {
      if (!fields.child_name.trim()) return "Please enter the child's full name.";
      if (!fields.class_level) return "Please choose a class level.";
    }
    if (s === 1) {
      if (!fields.parent_name.trim()) return "Please enter the parent or guardian's name.";
      if (!/^[+\d][\d\s-]{6,}$/.test(fields.phone.trim()))
        return "Please enter a valid phone number.";
      if (fields.email && !/^\S+@\S+\.\S+$/.test(fields.email))
        return "Please enter a valid email address or leave it blank.";
    }
    return "";
  }

  function next() {
    const v = validateStep(step);
    if (v) {
      setError(v);
      return;
    }
    setError("");
    setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFileError("");
    const f = e.target.files?.[0] ?? null;
    if (f && f.size > MAX_UPLOAD_BYTES) {
      setFileError("File is larger than 8MB. Please choose a smaller file.");
      e.target.value = "";
      setFile(null);
      return;
    }
    setFile(f);
  }

  async function uploadIfNeeded(): Promise<string | null> {
    if (!file) return null;
    const safeName = file.name.replace(/[^\w.-]+/g, "_");
    const path = `form-uploads/${Date.now()}-${safeName}`;
    try {
      const supabase = createClient();
      const { error: upErr } = await supabase.storage
        .from("uploads")
        .upload(path, file, { cacheControl: "3600", upsert: false });
      if (upErr) throw upErr;
    } catch {
      throw new Error("File upload failed. Please try again, or submit without a document.");
    }
    return path;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const v = validateStep(0) || validateStep(1);
    if (v) {
      setError(v);
      return;
    }
    setSending(true);
    setError("");
    try {
      const filePath = await uploadIfNeeded();
      const fd = new FormData();
      for (const [k, v] of Object.entries(fields)) fd.set(k, v);
      fd.set("form_elapsed_ms", String(elapsedMs()));
      if (filePath) fd.set("file_path", filePath);
      const result = await submitAdmission(fd);
      if (result.ok) {
        setReference(result.reference ?? null);
        setSubmitted(true);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setSending(false);
    }
  }

  /* ---- Confirmation screen ---- */
  if (submitted) {
    const waMessage = `Hello ${schoolName}, I just submitted an online admission application${reference ? ` (reference: ${reference})` : ""}. My name is ${fields.parent_name}.`;
    return (
      <div className="card border-l-4 border-l-green-600" role="status">
        <h2 className="text-2xl font-bold text-primary">Application received</h2>
        <p className="mt-2 text-primary/70">
          Thank you, {fields.parent_name}. Your application for{" "}
          <strong>{fields.child_name}</strong> ({fields.class_level}) has been
          received.
        </p>
        {reference ? (
          <p className="mt-4 rounded-lg bg-primary/5 px-4 py-3 font-mono text-lg font-bold text-primary">
            Reference: {reference}
          </p>
        ) : null}
        <p className="mt-4 text-sm text-primary/70">
          {reference
            ? "Keep this reference for follow-up. "
            : ""}
          The school office will contact you on <strong>{fields.phone}</strong>.
        </p>
        {whatsapp || phone ? (
          <div className="mt-6 flex flex-wrap gap-3">
            {whatsapp ? (
              <a
                href={waLink({ whatsapp }, waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn bg-[#25D366] text-white hover:opacity-90"
              >
                Continue on WhatsApp
              </a>
            ) : null}
            {phone ? (
              <a href={`tel:${phone.replace(/\s/g, "")}`} className="btn-outline">
                Call the School
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card relative">
      <SpamFields />

      {/* Step indicator */}
      <p className="mb-6 text-xs font-semibold uppercase tracking-wide text-primary/60 sm:hidden">
        Step {step + 1} of {steps.length}: {steps[step]}
      </p>
      <ol className="mb-8 hidden flex-wrap gap-2 sm:flex" aria-label="Application steps">
        {steps.map((s, i) => (
          <li
            key={s}
            aria-current={i === step ? "step" : undefined}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold",
              i === step
                ? "bg-primary text-white"
                : i < step
                  ? "bg-green-100 text-green-800"
                  : "bg-primary/5 text-primary/50",
            )}
          >
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      {step === 0 ? (
        <fieldset className="space-y-4">
          <legend className="sr-only">Child’s details</legend>
          <div>
            <label htmlFor="aa-child" className="label">Child’s full name *</label>
            <input id="aa-child" className="input" value={fields.child_name} onChange={set("child_name")} autoComplete="off" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="aa-dob" className="label">Date of birth</label>
              <input id="aa-dob" type="date" className="input" value={fields.date_of_birth} onChange={set("date_of_birth")} />
            </div>
            <div>
              <label htmlFor="aa-class" className="label">Class level *</label>
              <select id="aa-class" className="input" value={fields.class_level} onChange={set("class_level")}>
                <option value="">Choose…</option>
                {classLevels.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </fieldset>
      ) : null}

      {step === 1 ? (
        <fieldset className="space-y-4">
          <legend className="sr-only">Parent or guardian</legend>
          <div>
            <label htmlFor="aa-parent" className="label">Parent / guardian full name *</label>
            <input id="aa-parent" className="input" value={fields.parent_name} onChange={set("parent_name")} autoComplete="name" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="aa-phone" className="label">Phone / WhatsApp *</label>
              <input id="aa-phone" type="tel" className="input" value={fields.phone} onChange={set("phone")} autoComplete="tel" />
            </div>
            <div>
              <label htmlFor="aa-email" className="label">Email</label>
              <input id="aa-email" type="email" className="input" value={fields.email} onChange={set("email")} autoComplete="email" />
            </div>
          </div>
          <div>
            <label htmlFor="aa-address" className="label">Home address</label>
            <textarea id="aa-address" rows={2} className="input" value={fields.address} onChange={set("address")} autoComplete="street-address" />
          </div>
        </fieldset>
      ) : null}

      {step === 2 ? (
        <fieldset className="space-y-4">
          <legend className="sr-only">Background and documents</legend>
          <div>
            <label htmlFor="aa-prev" className="label">Previous school (if any)</label>
            <input id="aa-prev" className="input" value={fields.previous_school} onChange={set("previous_school")} />
          </div>
          <div>
            <label htmlFor="aa-msg" className="label">Anything we should know?</label>
            <textarea id="aa-msg" rows={3} className="input" value={fields.message} onChange={set("message")} />
          </div>
          <div>
            <label htmlFor="aa-file" className="label">
              Supporting document (optional, max 8MB — PDF, Word or image)
            </label>
            <input
              id="aa-file"
              ref={fileInput}
              type="file"
              accept={UPLOAD_ACCEPT}
              onChange={onFileChange}
              className="block w-full text-sm text-primary/70 file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-primary-dark"
            />
            {file ? (
              <p className="mt-1 text-xs text-green-700">Attached: {file.name}</p>
            ) : null}
            {fileError ? (
              <p className="mt-1 text-xs text-red-700" role="alert">{fileError}</p>
            ) : null}
          </div>
        </fieldset>
      ) : null}

      {step === 3 ? (
        <fieldset>
          <legend className="sr-only">Review your application</legend>
          <dl className="divide-y divide-primary/10 text-sm">
            {(
              [
                ["Child", fields.child_name],
                ["Date of birth", fields.date_of_birth || "—"],
                ["Class level", fields.class_level],
                ["Parent / guardian", fields.parent_name],
                ["Phone", fields.phone],
                ["Email", fields.email || "—"],
                ["Address", fields.address || "—"],
                ["Previous school", fields.previous_school || "—"],
                ["Message", fields.message || "—"],
                ["Document", file?.name ?? "—"],
              ] as [string, string][]
            ).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[6.5rem_1fr] gap-3 py-2.5 sm:grid-cols-[10rem_1fr] sm:gap-4">
                <dt className="font-semibold text-primary/60">{k}</dt>
                <dd className="min-w-0 break-words text-primary">{v}</dd>
              </div>
            ))}
          </dl>
        </fieldset>
      ) : null}

      {error ? (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}

      <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => {
            setError("");
            setStep((s) => Math.max(0, s - 1));
          }}
          disabled={step === 0 || sending}
          className="btn-outline w-full sm:w-auto disabled:invisible"
        >
          Back
        </button>
        {step < steps.length - 1 ? (
          <button type="button" onClick={next} className="btn-primary w-full sm:w-auto">
            Continue
          </button>
        ) : (
          <button type="submit" disabled={sending} className="btn-secondary w-full disabled:opacity-60 sm:w-auto">
            {sending ? "Submitting…" : "Submit Application"}
          </button>
        )}
      </div>
    </form>
  );
}
