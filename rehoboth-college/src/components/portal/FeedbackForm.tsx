"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/utils";

export type FeedbackChild = {
  id: string;
  full_name: string;
  class_level: string;
};

export const FEEDBACK_CATEGORIES = [
  "Academic progress",
  "Behaviour and welfare",
  "Fees and records",
  "Result query",
  "Health and safety",
  "Other",
] as const;

type ActionResult = { ok: boolean; message: string };

/** Parent complaint / review form. Submits to a server action that verifies the child link. */
export function FeedbackForm({
  students,
  action,
  defaultStudentId,
}: {
  students: FeedbackChild[];
  action: (formData: FormData) => Promise<ActionResult>;
  defaultStudentId?: string;
}) {
  const [kind, setKind] = useState<"complaint" | "review">("complaint");
  const [rating, setRating] = useState(0);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [formKey, setFormKey] = useState(0);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setMessage("");
    const fd = new FormData(e.currentTarget);
    fd.set("kind", kind);
    fd.set("rating", kind === "review" ? String(rating) : "");
    startTransition(async () => {
      const result = await action(fd);
      if (result.ok) {
        setMessage(result.message);
        setRating(0);
        setKind("complaint");
        setFormKey((k) => k + 1);
      } else {
        setError(result.message);
      }
    });
  }

  if (students.length === 0) {
    return (
      <div className="card text-sm text-primary/70">
        No child is linked to this account yet. Please contact the school office so
        your child can be added before you send a complaint or review.
      </div>
    );
  }

  return (
    <form key={formKey} onSubmit={onSubmit} className="space-y-5">
      <div>
        <span className="label">What would you like to send?</span>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Message type">
          {(
            [
              { value: "complaint", label: "Complaint", hint: "Something to resolve" },
              { value: "review", label: "Review", hint: "Feedback on progress" },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={kind === option.value}
              onClick={() => setKind(option.value)}
              className={cn(
                "rounded-xl border px-4 py-3 text-left transition-colors",
                kind === option.value
                  ? "border-primary bg-primary text-white"
                  : "border-primary/15 bg-white text-primary hover:border-primary/40",
              )}
            >
              <span className="block text-sm font-semibold">{option.label}</span>
              <span
                className={cn(
                  "mt-0.5 block text-xs",
                  kind === option.value ? "text-white/70" : "text-primary/50",
                )}
              >
                {option.hint}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="feedback-child" className="label">
            Child
          </label>
          <select
            id="feedback-child"
            name="student_id"
            className="input"
            defaultValue={defaultStudentId ?? students[0]?.id}
            required
          >
            {students.map((child) => (
              <option key={child.id} value={child.id}>
                {child.full_name} — {child.class_level}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="feedback-category" className="label">
            Category
          </label>
          <select id="feedback-category" name="category" className="input">
            {FEEDBACK_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </div>

      {kind === "review" ? (
        <div>
          <span className="label">How would you rate the school&apos;s support this term?</span>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Rating out of five">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} out of 5`}
                onClick={() => setRating(value)}
                className={cn(
                  "h-11 w-11 rounded-full border text-sm font-bold transition-colors",
                  rating >= value
                    ? "border-primary bg-primary text-white"
                    : "border-primary/20 bg-white text-primary/60 hover:border-primary/40",
                )}
              >
                {value}
              </button>
            ))}
            <span className="self-center text-xs text-primary/50">
              {rating ? `${rating} of 5 selected` : "Optional"}
            </span>
          </div>
        </div>
      ) : null}

      <div>
        <label htmlFor="feedback-subject" className="label">
          Subject
        </label>
        <input
          id="feedback-subject"
          name="subject"
          type="text"
          required
          maxLength={140}
          placeholder={
            kind === "complaint"
              ? "e.g. Missing second CA score in Mathematics"
              : "e.g. Improvement in English this term"
          }
          className="input"
        />
      </div>

      <div>
        <label htmlFor="feedback-message" className="label">
          Message
        </label>
        <textarea
          id="feedback-message"
          name="message"
          rows={5}
          required
          maxLength={2000}
          placeholder="Tell the school exactly what happened and what you would like them to do."
          className="input"
        />
        <p className="mt-1 text-xs text-primary/50">
          The school replies here in your portal. Please avoid sending urgent medical or
          safety concerns this way — call the school office directly.
        </p>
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

      <button type="submit" disabled={pending} className="btn-primary w-full disabled:opacity-60 sm:w-auto">
        {pending ? "Sending…" : kind === "review" ? "Submit review" : "Send complaint"}
      </button>
    </form>
  );
}
