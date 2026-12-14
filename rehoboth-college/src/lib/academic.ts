import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/portal";
import { currentSession, TERMS } from "@/lib/results";

/**
 * Academic sessions and terms, plus the automatic promotion that runs when a
 * new session starts. Sessions live in the database so the school can change
 * them without a deploy; see supabase/academics.sql.
 */

export type AcademicTerm = {
  id: string;
  term: string;
  start_date: string;
  end_date: string;
};

export type AcademicSession = {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  terms: AcademicTerm[];
};

type RawSession = Omit<AcademicSession, "terms"> & {
  academic_terms?: AcademicTerm[] | null;
};

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("YOUR-PROJECT")) return null;
  return createClient();
}

function termOrder(term: string): number {
  const index = TERMS.findIndex((t) => t.value === term);
  return index === -1 ? 99 : index;
}

/** Every session with its terms, newest first. Safe to call publicly. */
export async function getAcademicSessions(): Promise<AcademicSession[]> {
  const supabase = db();
  if (!supabase) return [];

  const { data } = await supabase
    .from("academic_sessions")
    .select(
      "id, name, start_date, end_date, is_current, academic_terms(id, term, start_date, end_date)",
    )
    .order("name", { ascending: false });

  return ((data ?? []) as unknown as RawSession[]).map((row) => ({
    id: row.id,
    name: row.name,
    start_date: row.start_date,
    end_date: row.end_date,
    is_current: row.is_current,
    terms: [...(row.academic_terms ?? [])].sort(
      (a, b) => termOrder(a.term) - termOrder(b.term),
    ),
  }));
}

export async function getCurrentAcademicSession(): Promise<AcademicSession | null> {
  const sessions = await getAcademicSessions();
  return sessions.find((s) => s.is_current) ?? null;
}

/**
 * The name shown on result forms and report sheets. Falls back to the
 * September–August derivation when the school has not configured sessions yet.
 */
export async function getCurrentSessionName(): Promise<string> {
  const current = await getCurrentAcademicSession();
  return current?.name || currentSession();
}

let lastPromotionCheck = 0;
const PROMOTION_INTERVAL_MS = 60_000;

/**
 * Runs the database promotion routine at most once a minute per server
 * instance. It is idempotent: students are moved only once per session, and a
 * failure never blocks a page from rendering.
 */
export async function syncAcademicProgress(force = false): Promise<number | null> {
  if (!force && Date.now() - lastPromotionCheck < PROMOTION_INTERVAL_MS) return null;
  lastPromotionCheck = Date.now();

  try {
    const service = createServiceClient();
    const { data, error } = await service.rpc("promote_students_to_current_session");
    if (error) return null;
    return typeof data === "number" ? data : null;
  } catch {
    return null;
  }
}
