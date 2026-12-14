import { createClient } from "@/lib/supabase/server";
import { school, portals, brand } from "@/config/school";

export type Settings = {
  phones: string[];
  whatsapp: string;
  email: string;
  hours: string;
  colors: { primary: string; secondary: string; accent: string };
  socials: Record<string, string>;
  portals: typeof portals;
  announcement: { message: string; link: string; enabled: boolean };
  ticker: { message: string; enabled: boolean };
};

const defaults: Settings = {
  phones: [...school.phones],
  whatsapp: school.whatsapp,
  email: school.email,
  hours: school.hours,
  colors: { ...brand },
  socials: { ...school.socials },
  portals: { ...portals, classSites: { ...portals.classSites } },
  announcement: { message: "", link: "", enabled: false },
  ticker: { message: "", enabled: false },
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/**
 * Merge admin-editable settings (Supabase `settings` table, key/value) over
 * the code defaults in src/config/school.ts. Never throws — falls back to
 * defaults when Supabase is not configured yet (e.g. first `npm run dev`).
 */
export async function getSettings(): Promise<Settings> {
  const out: Settings = {
    ...defaults,
    phones: [...defaults.phones],
    colors: { ...defaults.colors },
    socials: { ...defaults.socials },
    portals: {
      ...defaults.portals,
      classSites: { ...defaults.portals.classSites },
    },
    announcement: { ...defaults.announcement },
    ticker: { ...defaults.ticker },
  };

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("YOUR-PROJECT")) return out;

  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("settings")
      .select("key, value")
      .eq("public", true);
    if (!data) return out;

    const map = Object.fromEntries(data.map((r) => [r.key, r.value]));
    if (Array.isArray(map.phones)) out.phones = map.phones as string[];
    if (typeof map.whatsapp === "string" && map.whatsapp)
      out.whatsapp = map.whatsapp;
    if (typeof map.email === "string" && map.email) out.email = map.email;
    if (typeof map.hours === "string" && map.hours) out.hours = map.hours;
    if (isRecord(map.socials)) out.socials = { ...out.socials, ...(map.socials as Record<string, string>) };
    if (isRecord(map.portals))
      out.portals = {
        ...out.portals,
        ...(map.portals as typeof portals),
        classSites: {
          ...out.portals.classSites,
          ...((map.portals as { classSites?: object }).classSites ?? {}),
        },
      };
    for (const c of ["primary", "secondary", "accent"] as const) {
      const colors = map.colors;
      if (isRecord(colors) && typeof colors[c] === "string" && colors[c]) {
        out.colors[c] = colors[c] as string;
      }
    }
    if (isRecord(map.announcement))
      out.announcement = { ...out.announcement, ...(map.announcement as typeof out.announcement) };
    if (isRecord(map.ticker))
      out.ticker = { ...out.ticker, ...(map.ticker as typeof out.ticker) };
  } catch {
    // Keep defaults.
  }
  return out;
}

export { waLink } from "@/lib/wa";
