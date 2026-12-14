/**
 * Anti-spam helpers shared by every public form.
 *
 * - Honeypot: hidden fields a human never fills; any value = bot.
 * - Time trap: the browser reports how long the form was open
 *   (`form_elapsed_ms`); submissions faster than MIN_SECONDS are rejected.
 *   A duration is used rather than an absolute timestamp so a wrong device
 *   clock or a prerendered page cannot block genuine visitors. There is no
 *   upper bound — a visitor may legitimately leave a form open for hours.
 * - Rate limiting: handled per-action via lib/ratelimit.ts.
 */

export const MIN_FILL_SECONDS = 3;

export function checkHoneypot(formData: FormData): boolean {
  const trap = formData.get("website");
  const trap2 = formData.get("company");
  return !trap && !trap2;
}

export function checkTimeTrap(formData: FormData): boolean {
  const raw = formData.get("form_elapsed_ms");
  if (typeof raw !== "string" || !raw) return false;
  const ms = Number(raw);
  if (!Number.isFinite(ms)) return false;
  const seconds = ms / 1000;
  return seconds >= MIN_FILL_SECONDS;
}

export function spamCheck(formData: FormData): { ok: true } | { ok: false } {
  if (!checkHoneypot(formData) || !checkTimeTrap(formData)) {
    // Pretend success to bots; the caller should show a generic "received" state.
    return { ok: false };
  }
  return { ok: true };
}

export function str(formData: FormData, key: string, max = 2000): string {
  const v = formData.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
