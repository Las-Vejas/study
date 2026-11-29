import "server-only";
import { effectiveScopes, SCOPES, type Scope } from "@/lib/scopes";
import { getCurrentUser, type CurrentUser } from "./auth";
import { authenticateBearer } from "./bearer";

export interface RequestAuth {
  user: CurrentUser;
  scopes: Scope[];
  via: "session" | "token";
  tokenId?: string;
}

/**
 * The caller of an API request: a bearer token (personal or OAuth) when an
 * Authorization header is sent, otherwise the browser session cookie.
 */
export async function authenticateRequest(req: Request): Promise<RequestAuth | null> {
  if (/^Bearer\s/i.test(req.headers.get("authorization") ?? "")) {
    const b = await authenticateBearer(req);
    if (!b) return null;
    return {
      user: { id: b.id, email: b.email, name: b.name, role: b.role, timeZone: b.timeZone, sessionId: "", onboarded: true /* only pages show the welcome picker */ },
      scopes: b.scopes,
      via: "token",
      tokenId: b.tokenId,
    };
  }
  const user = await getCurrentUser();
  if (!user) return null;
  return { user, scopes: effectiveScopes(SCOPES, user.role), via: "session" };
}
