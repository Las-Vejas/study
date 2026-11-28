// Access scopes for personal access tokens, OAuth grants and the API.
// A browser session has every scope (admin only for superadmins).

export const SCOPES = ["read", "write", "files", "admin"] as const;
export type Scope = (typeof SCOPES)[number];

/** What tokens created before scopes existed (and OAuth grants without a scope) get. */
export const DEFAULT_SCOPES: Scope[] = ["read", "write", "files"];

export const SCOPE_LABELS: Record<Scope, { title: string; description: string }> = {
  read: { title: "Read", description: "See your subjects, study time, calendar, tests, quizzes and stats." },
  write: { title: "Write", description: "Log questions, control the timer, plan blocks, save quizzes and marking results." },
  files: { title: "Files", description: "Open your uploaded papers and photos (sent to the assistant as images and text)." },
  admin: { title: "Admin", description: "Superadmin tools: users, quotas and app-wide activity." },
};

export function isScope(value: string): value is Scope {
  return (SCOPES as readonly string[]).includes(value);
}

/**
 * Parses an OAuth `scope` parameter. Unknown words (such as the old "mcp")
 * are ignored; nothing recognised means the default scopes.
 */
export function parseScopeParam(param: string | null | undefined): Scope[] {
  const words = (param ?? "").split(/[\s,]+/).filter(isScope);
  return words.length ? normaliseScopes(words) : [...DEFAULT_SCOPES];
}

export function normaliseScopes(scopes: readonly string[]): Scope[] {
  return SCOPES.filter((s) => scopes.includes(s));
}

/** Admin is only ever effective for superadmins, whatever the token says. */
export function effectiveScopes(granted: readonly string[], role: "USER" | "SUPERADMIN"): Scope[] {
  return normaliseScopes(granted).filter((s) => s !== "admin" || role === "SUPERADMIN");
}

export function hasScope(granted: readonly Scope[], needed: Scope): boolean {
  return granted.includes(needed);
}
