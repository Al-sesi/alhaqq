import { createClient } from "@/lib/supabase/server";

/**
 * Server-side rate limiting backed by the `rate_limits` table, so it works
 * across serverless invocations (unlike an in-memory map).
 *
 * Returns null when limiting is unavailable (Supabase not configured) —
 * forms still pass; the honeypot and time trap remain active.
 */
export async function rateLimit(
  bucket: string,
  identifier: string,
  limit: number,
  windowSeconds: number,
): Promise<{ ok: boolean; retryAfterSeconds: number } | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("YOUR-PROJECT")) return null;

  try {
    const supabase = createClient();
    const { data, error } = await supabase.rpc("rate_limit_check", {
      p_bucket: bucket,
      p_identifier: identifier,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });
    if (error || !data) return null;
    const row = Array.isArray(data) ? data[0] : data;
    return {
      ok: Boolean(row?.allowed),
      retryAfterSeconds: Math.max(0, Number(row?.retry_after ?? 0)),
    };
  } catch {
    return null;
  }
}

export function clientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}
