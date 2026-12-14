"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/portal";
import { findAuthUserByEmail } from "@/lib/admin-users";
import { TABLES, type TableDef } from "@/lib/admin-schema";
import { slugify } from "@/lib/utils";
import { str } from "@/lib/forms";
import { INBOX_TABLES, INBOX_STATUSES, type InboxType } from "@/lib/inbox";

export type ActionState = { ok: boolean; message: string };

/**
 * Content changes affect the home page, section pages, the ticker, the
 * announcement bar and every layout that renders them. Revalidating the root
 * layout clears the whole public site so an admin's save is visible on the
 * next visit — no page is left showing an older copy.
 */
function revalidatePublicSite() {
  revalidatePath("/", "layout");
}

/** Sign out and return to the login page. */
export async function signOut() {
  const { supabase } = await requireAdmin();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/**
 * Generic save for content tables. The admin session is re-verified here —
 * is_admin() is checked on every single write, in addition to RLS.
 */
export async function saveRecord(
  tableKey: string,
  id: string | null,
  formData: FormData,
): Promise<ActionState> {
  const def = TABLES[tableKey];
  if (!def) return { ok: false, message: "Unknown table." };

  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { ok: false, message: "Not authorised." };

  const record = buildRecord(def, formData);
  if (!record) return { ok: false, message: "Please fill the required fields." };

  let error;
  if (id) {
    ({ error } = await supabase.from(def.table).update(record).eq("id", id));
    if (error?.code === "23505" && "slug" in record) {
      return {
        ok: false,
        message: "That slug is already used by another item. Choose a different one.",
      };
    }
  } else {
    ({ error } = await supabase.from(def.table).insert(record));
    // Two posts with the same title share a slug. Retry once with a short
    // suffix instead of rejecting the save and losing the admin's typing.
    if (error?.code === "23505" && "slug" in record) {
      const retrySlug = `${String(record.slug).slice(0, 190)}-${Date.now().toString(36).slice(-4)}`;
      ({ error } = await supabase
        .from(def.table)
        .insert({ ...record, slug: retrySlug }));
    }
  }
  if (error) {
    if (error.code === "23505") {
      return { ok: false, message: "An item with those details already exists. Change the title or slug." };
    }
    if (error.code === "23502") {
      return { ok: false, message: "Please fill the required fields." };
    }
    if (error.code === "42501" || /row-level security/i.test(error.message)) {
      return { ok: false, message: "You do not have permission to save this item." };
    }
    return { ok: false, message: "Could not save this item. Please try again." };
  }

  revalidatePublicSite();
  revalidatePath("/admin");
  revalidatePath(`/admin/content/${tableKey}`);
  return { ok: true, message: "Saved — it is now live on the site." };
}

export async function toggleStatus(
  tableKey: string,
  id: string,
  status: string,
): Promise<ActionState> {
  const def = TABLES[tableKey];
  if (!def) return { ok: false, message: "Unknown table." };
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { ok: false, message: "Not authorised." };
  const { error } = await supabase
    .from(def.table)
    .update({ status })
    .eq("id", id);
  if (error) return { ok: false, message: "Could not update the status. Please try again." };
  revalidatePublicSite();
  revalidatePath(`/admin/content/${tableKey}`);
  return { ok: true, message: "Updated." };
}

export async function deleteRecord(tableKey: string, id: string): Promise<ActionState> {
  const def = TABLES[tableKey];
  if (!def) return { ok: false, message: "Unknown table." };
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { ok: false, message: "Not authorised." };

  const { error } = await supabase.from(def.table).delete().eq("id", id);
  if (error) {
    return {
      ok: false,
      message:
        error.code === "23503"
          ? "This item is still used elsewhere, so it cannot be deleted."
          : "Could not delete this item. Please try again.",
    };
  }
  revalidatePublicSite();
  revalidatePath(`/admin/content/${tableKey}`);
  return { ok: true, message: "Deleted." };
}

function buildRecord(def: TableDef, formData: FormData): Record<string, unknown> | null {
  const record: Record<string, unknown> = {};
  for (const col of def.columns) {
    if (col.type === "file") continue; // handled by hidden field set client-side
    const raw = str(formData, col.name, col.type === "textarea" ? 20000 : 500);
    if (col.type === "number") {
      record[col.name] = raw === "" ? 0 : Number(raw);
    } else if (col.type === "date") {
      record[col.name] = raw || null;
    } else {
      record[col.name] = raw;
    }
    if (col.required && !raw) return null;
  }
  // File path columns travel in hidden fields.
  for (const col of def.columns) {
    if (col.type === "file") {
      const path = str(formData, col.name, 500);
      if (col.required && !path) return null;
      record[col.name] = path || null;
    }
  }
  // Auto-slug tables.
  if ("slug" in record) {
    const title = String(record[def.titleColumn] ?? "");
    record.slug = slugify(String(record.slug || title)).slice(0, 200);
    // Titles made only of symbols would produce an empty slug; fall back to a
    // generated one so the save never fails.
    if (!record.slug) record.slug = `item-${Date.now().toString(36)}`;
  }
  return record;
}

/* ------------------------------ Inbox ------------------------------ */

export async function setInboxStatus(
  type: InboxType,
  id: string,
  status: string,
): Promise<ActionState> {
  if (!INBOX_STATUSES.includes(status as (typeof INBOX_STATUSES)[number])) {
    return { ok: false, message: "Invalid status." };
  }
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { ok: false, message: "Not authorised." };
  const { error } = await supabase
    .from(INBOX_TABLES[type])
    .update({ status })
    .eq("id", id);
  if (error) return { ok: false, message: "Could not update the status. Please try again." };
  revalidatePath("/admin/inbox");
  return { ok: true, message: "Status updated." };
}

/* ----------------------------- Settings ---------------------------- */

export async function saveSettings(formData: FormData): Promise<ActionState> {
  const { supabase, isAdmin } = await requireAdmin();
  if (!isAdmin) return { ok: false, message: "Not authorised." };

  const phones = str(formData, "phones", 500)
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean);

  const entries: [string, unknown][] = [
    ["phones", phones],
    ["whatsapp", str(formData, "whatsapp", 30).replace(/\s/g, "")],
    ["email", str(formData, "email", 200)],
    ["hours", str(formData, "hours", 100)],
    [
      "colors",
      {
        primary: str(formData, "color_primary", 20),
        secondary: str(formData, "color_secondary", 20),
        accent: str(formData, "color_accent", 20),
      },
    ],
    [
      "socials",
      {
        facebook: str(formData, "social_facebook", 300),
        instagram: str(formData, "social_instagram", 300),
        youtube: str(formData, "social_youtube", 300),
        twitter: str(formData, "social_twitter", 300),
      },
    ],
    [
      "portals",
      {
        payment: str(formData, "portal_payment", 300),
        classSites: {
          creche: str(formData, "portal_creche", 300),
          kindergarten1: str(formData, "portal_kindergarten1", 300),
          kindergarten2: str(formData, "portal_kindergarten2", 300),
          nursery1: str(formData, "portal_nursery1", 300),
          nursery2: str(formData, "portal_nursery2", 300),
          basic1: str(formData, "portal_basic1", 300),
          basic2: str(formData, "portal_basic2", 300),
          basic3: str(formData, "portal_basic3", 300),
          basic4: str(formData, "portal_basic4", 300),
          basic5: str(formData, "portal_basic5", 300),
          jss1: str(formData, "portal_jss1", 300),
          jss2: str(formData, "portal_jss2", 300),
          jss3: str(formData, "portal_jss3", 300),
          ss1: str(formData, "portal_ss1", 300),
          ss2: str(formData, "portal_ss2", 300),
          ss3: str(formData, "portal_ss3", 300),
        },
        externalProgrammes: str(formData, "portal_external", 300),
        studentPortal: str(formData, "portal_student", 300),
        parentPortal: str(formData, "portal_parent", 300),
        cooperativeLogin: str(formData, "portal_cooperative", 300),
      },
    ],
    [
      "announcement",
      {
        message: str(formData, "announcement_message", 500),
        link: str(formData, "announcement_link", 300),
        enabled: formData.get("announcement_enabled") === "on",
      },
    ],
    [
      "ticker",
      {
        message: str(formData, "ticker_message", 500),
        enabled: formData.get("ticker_enabled") === "on",
      },
    ],
  ];

  for (const [key, value] of entries) {
    const { error } = await supabase
      .from("settings")
      .upsert({ key, value, public: true }, { onConflict: "key" });
    if (error) return { ok: false, message: `Could not save ${key}. Please try again.` };
  }

  revalidatePublicSite();
  revalidatePath("/admin/settings");
  return { ok: true, message: "Settings saved." };
}

/* --------------------------- Admin users --------------------------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function friendlyAdminError(code: string, message: string): string {
  if (code === "23505") return "That account is already an administrator.";
  if (/already registered|already been registered|exists/i.test(message)) {
    return "An account with that email already exists. Check the address and try again.";
  }
  return `Could not add the administrator: ${message}`;
}

/**
 * Invite an administrator by email.
 *
 * - Existing account → the user is promoted (safe to click twice).
 * - No account yet → one is created with the temporary password given.
 *
 * Uses the service-role key, so it runs only after requireAdmin() succeeds.
 */
export async function inviteAdmin(formData: FormData): Promise<ActionState> {
  const { isAdmin } = await requireAdmin();
  if (!isAdmin) return { ok: false, message: "Not authorised." };

  const email = str(formData, "email", 200).toLowerCase();
  const password = str(formData, "password", 200);
  if (!EMAIL_RE.test(email)) {
    return { ok: false, message: "Enter a valid email address." };
  }
  if (password && password.length < 8) {
    return { ok: false, message: "The temporary password must be at least 8 characters." };
  }

  let service: ReturnType<typeof createServiceClient>;
  try {
    service = createServiceClient();
  } catch {
    return {
      ok: false,
      message:
        "Administrator accounts cannot be changed right now: the server is missing its service-role key.",
    };
  }

  let user = await findAuthUserByEmail(email);
  let created = false;

  if (!user) {
    if (password.length < 8) {
      return {
        ok: false,
        message: `No account uses ${email} yet. Enter a temporary password of at least 8 characters and one will be created.`,
      };
    }
    const { data, error } = await service.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { role: "admin" },
    });
    if (error || !data.user) {
      return { ok: false, message: friendlyAdminError(error?.code ?? "", error?.message ?? "") };
    }
    user = { id: data.user.id, email: data.user.email ?? email, name: null };
    created = true;
  }

  const { data: existing } = await service
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!existing) {
    const { error: insertError } = await service
      .from("admins")
      .insert({ user_id: user.id });
    if (insertError) {
      if (created) await service.auth.admin.deleteUser(user.id);
      return {
        ok: false,
        message: friendlyAdminError(insertError.code ?? "", insertError.message),
      };
    }
    revalidatePath("/admin/admins");
  }

  if (existing) {
    return { ok: true, message: `${email} is already an administrator.` };
  }
  return {
    ok: true,
    message: created
      ? `Account created — ${email} can now sign in at /admin/login with the temporary password you set.`
      : `${email} is now an administrator.`,
  };
}

/** Revoke administrator access. The auth account itself is kept. */
export async function removeAdmin(userId: string): Promise<ActionState> {
  const { supabase, user, isAdmin } = await requireAdmin();
  if (!isAdmin) return { ok: false, message: "Not authorised." };
  if (!userId) return { ok: false, message: "Choose an administrator to remove." };
  if (user?.id === userId) {
    return { ok: false, message: "You cannot remove your own administrator access." };
  }

  const { count, error: countError } = await supabase
    .from("admins")
    .select("*", { count: "exact", head: true });
  if (countError) return { ok: false, message: "Could not check the administrator list." };
  if ((count ?? 0) <= 1) {
    return { ok: false, message: "At least one administrator must remain." };
  }

  const { error } = await supabase.from("admins").delete().eq("user_id", userId);
  if (error) return { ok: false, message: "Could not remove the administrator. Please try again." };

  revalidatePath("/admin/admins");
  return { ok: true, message: "Administrator access removed. Their account still exists." };
}
