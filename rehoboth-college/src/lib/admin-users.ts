import { createServiceClient } from "@/lib/portal";

/**
 * Auth-user lookups for the admin-membership screens. The GoTrue admin API
 * lists users a page at a time, so every lookup here walks the list instead
 * of trusting the first page (schools can have more than 50 accounts).
 */

export type AuthUserSummary = {
  id: string;
  email: string | null;
  name: string | null;
};

const PAGE_SIZE = 500;
const MAX_PAGES = 200;

type GoTrueUser = {
  id: string;
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
};

function summarise(user: GoTrueUser): AuthUserSummary {
  const fullName = user.user_metadata?.full_name;
  return {
    id: user.id,
    email: user.email ?? null,
    name: typeof fullName === "string" && fullName.trim() ? fullName.trim() : null,
  };
}

async function collectAuthUsers(
  matches: (user: GoTrueUser) => boolean,
  enough: (found: AuthUserSummary[]) => boolean,
): Promise<AuthUserSummary[]> {
  const found: AuthUserSummary[] = [];
  let service: ReturnType<typeof createServiceClient>;
  try {
    service = createServiceClient();
  } catch {
    return found;
  }

  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, error } = await service.auth.admin.listUsers({
      page,
      perPage: PAGE_SIZE,
    });
    if (error) break;
    const users = (data?.users ?? []) as GoTrueUser[];
    for (const user of users) {
      if (matches(user)) found.push(summarise(user));
    }
    if (enough(found)) break;
    if (users.length < PAGE_SIZE) break;
  }
  return found;
}

export async function findAuthUserByEmail(email: string): Promise<AuthUserSummary | null> {
  const wanted = email.trim().toLowerCase();
  const [user] = await collectAuthUsers(
    (u) => (u.email ?? "").toLowerCase() === wanted,
    (found) => found.length > 0,
  );
  return user ?? null;
}

/** Email/name for a set of user ids. Missing entries mean the id is not found. */
export async function describeAuthUsers(
  userIds: string[],
): Promise<Map<string, AuthUserSummary>> {
  const map = new Map<string, AuthUserSummary>();
  const wanted = new Set(userIds.filter(Boolean));
  if (wanted.size === 0) return map;

  const users = await collectAuthUsers(
    (u) => wanted.has(u.id),
    (found) => found.length >= wanted.size,
  );
  for (const user of users) map.set(user.id, user);
  return map;
}
