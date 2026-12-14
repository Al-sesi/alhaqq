"use client";

/** Print / save-as-PDF button for report sheets and ID cards. */
export function PrintButton({ label = "Print or save PDF" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn-primary print:hidden"
    >
      {label}
    </button>
  );
}
