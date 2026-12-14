import { createClient } from "@/lib/supabase/server";
import { storageUrl as sharedStorageUrl } from "@/lib/storage-url";

/**
 * Read helpers for public content. Every public query filters on
 * status = 'published' so drafts are never readable (belt-and-braces on
 * top of RLS). All helpers return [] / null gracefully when Supabase is
 * not configured yet, so the site renders with config-file content only.
 */

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("YOUR-PROJECT")) return null;
  return createClient();
}

export type NewsPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  image_path: string | null;
  event_date: string | null;
  created_at: string;
};

export async function getNews(limit = 50): Promise<NewsPost[]> {
  const supabase = db();
  if (!supabase) return [];
  const { data } = await supabase
    .from("news")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data as NewsPost[]) ?? [];
}

export async function getNewsBySlug(slug: string): Promise<NewsPost | null> {
  const supabase = db();
  if (!supabase) return null;
  const { data } = await supabase
    .from("news")
    .select("*")
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  return (data as NewsPost) ?? null;
}

export async function getEvents(limit = 50) {
  const supabase = db();
  if (!supabase) return [];
  // No date cut-off: anything an admin publishes must be visible. The news
  // page splits these into upcoming and past events for display.
  const { data } = await supabase
    .from("events")
    .select("*")
    .eq("status", "published")
    .order("event_date", { ascending: true })
    .limit(limit);
  return data ?? [];
}

export type CalendarEntry = {
  id: string;
  term: string;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string | null;
  status: string;
};

export async function getCalendar(): Promise<CalendarEntry[]> {
  const supabase = db();
  if (!supabase) return [];
  const { data } = await supabase
    .from("calendar_entries")
    .select("*")
    .eq("status", "published")
    .order("start_date", { ascending: true });
  return (data as CalendarEntry[]) ?? [];
}

export async function getGallery() {
  const supabase = db();
  if (!supabase) return [];
  const { data } = await supabase
    .from("gallery_images")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getDownloads() {
  const supabase = db();
  if (!supabase) return [];
  const { data } = await supabase
    .from("downloads")
    .select("*")
    .eq("status", "published")
    .order("title", { ascending: true });
  return data ?? [];
}

export async function getGovernors() {
  const supabase = db();
  if (!supabase) return [];
  const { data } = await supabase
    .from("governors")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getStaff() {
  const supabase = db();
  if (!supabase) return [];
  const { data } = await supabase
    .from("staff")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getCareers() {
  const supabase = db();
  if (!supabase) return [];
  const { data } = await supabase
    .from("careers")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getCareerBySlug(slug: string) {
  const supabase = db();
  if (!supabase) return null;
  const { data } = await supabase
    .from("careers")
    .select("*")
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  return data ?? null;
}

export async function getAchievements() {
  const supabase = db();
  if (!supabase) return [];
  const { data } = await supabase
    .from("achievements")
    .select("*")
    .eq("status", "published")
    .order("year", { ascending: false })
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getFees() {
  const supabase = db();
  if (!supabase) return [];
  const { data } = await supabase
    .from("fees")
    .select("*")
    .eq("status", "published")
    .order("sort_order", { ascending: true });
  return data ?? [];
}

export async function getAnnouncements() {
  const supabase = db();
  if (!supabase) return [];
  const { data } = await supabase
    .from("announcements")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(10);
  return data ?? [];
}

export function storageUrl(path: string | null | undefined): string | null {
  return sharedStorageUrl(path);
}
