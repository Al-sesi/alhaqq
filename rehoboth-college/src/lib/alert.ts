import { school } from "@/config/school";

/**
 * Email alert to the school address when a form is submitted.
 * Uses the Resend API when RESEND_API_KEY is set; otherwise logs the alert
 * and returns silently. Never throws — form submission must not fail
 * because alerting failed.
 */
export async function sendAlert(subject: string, text: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.ALERT_EMAIL_TO ?? school.email;
  const from =
    process.env.ALERT_EMAIL_FROM ?? "School Website <onboarding@resend.dev>";
  if (!apiKey || !to) {
    console.log(`[alert skipped — no RESEND_API_KEY] ${subject}\n${text}`);
    return;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, text }),
    });
    if (!res.ok) {
      console.error("Alert email failed:", res.status, await res.text());
    }
  } catch (err) {
    console.error("Alert email error:", err);
  }
}

export function formatRecord(record: Record<string, unknown>): string {
  return Object.entries(record)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${k}: ${String(v)}`)
    .join("\n");
}
