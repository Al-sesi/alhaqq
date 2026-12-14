"use client";

import { useState } from "react";
import { submitEnquiry } from "@/app/actions";
import { SpamFields } from "./spamFields";
import { useFormTimer } from "./useFormTimer";

export function ContactForm({ page = "" }: { page?: string }) {
  const elapsedMs = useFormTimer();
  const [state, setState] = useState<
    "idle" | "sending" | "sent" | "error"
  >("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    setError("");
    const fd = new FormData(e.currentTarget);
    fd.set("page", page);
    fd.set("form_elapsed_ms", String(elapsedMs()));
    const result = await submitEnquiry(fd);
    if (result.ok) {
      setState("sent");
      e.currentTarget.reset();
    } else {
      setError(result.error);
      setState("error");
    }
  }

  if (state === "sent") {
    return (
      <div className="card border-l-4 border-l-green-600" role="status">
        <h3 className="font-bold text-primary">Message received</h3>
        <p className="mt-1 text-sm text-primary/70">
          Thank you. The school office will get back to you as soon as possible.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card relative space-y-4" noValidate={false}>
      <SpamFields />
      <input type="hidden" name="page" value={page} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="label">Your name *</label>
          <input id="cf-name" name="name" required className="input" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="cf-phone" className="label">Phone / WhatsApp</label>
          <input id="cf-phone" name="phone" type="tel" className="input" autoComplete="tel" />
        </div>
      </div>
      <div>
        <label htmlFor="cf-email" className="label">Email</label>
        <input id="cf-email" name="email" type="email" className="input" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="cf-subject" className="label">Subject</label>
        <input id="cf-subject" name="subject" className="input" />
      </div>
      <div>
        <label htmlFor="cf-message" className="label">Message *</label>
        <textarea id="cf-message" name="message" required rows={5} className="input" />
      </div>
      {state === "error" ? (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" disabled={state === "sending"} className="btn-primary w-full disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send Message"}
      </button>
    </form>
  );
}
