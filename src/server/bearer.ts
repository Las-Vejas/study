import "server-only";
import { DEFAULT_SCOPES, effectiveScopes, type Scope } from "@/lib/scopes";
import { hashToken } from "@/lib/tokens";
import { resolveTimeZone } from "@/lib/timezone";
import { db } from "./db";

export interface BearerUser {
  id: string;
  email: string;
  name: string;
  role: "USER" | "SUPERADMIN";
  timeZone: string;
  tokenId: string;
  scopes: Scope[];
}

const LAST_USED_INTERVAL_MS = 5 * 60 * 1000;

/** Resolves `Authorization: Bearer <token>` (personal or OAuth access token) to a user. */
export async function authenticateBearer(req: Request): Promise<BearerUser | null> {
  const header = req.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(\S+)$/i.exec(header);
  if (!match) return null;
  const token = await db.accessToken.findUnique({
    where: { tokenHash: hashToken(match[1]) },
    include: { user: true },
  });
  const now = new Date();
  if (!token || token.revokedAt || (token.expiresAt && token.expiresAt < now) || token.user.disabledAt) return null;
  if (!token.lastUsedAt || now.getTime() - token.lastUsedAt.getTime() > LAST_USED_INTERVAL_MS) {
    await db.accessToken.update({ where: { id: token.id }, data: { lastUsedAt: now } }).catch(() => {});
  }
  return {
    id: token.user.id,
    email: token.user.email,
    name: token.user.name,
    role: token.user.role,
    timeZone: resolveTimeZone(token.user.timezone),
    tokenId: token.id,
    scopes: effectiveScopes(DEFAULT_SCOPES, token.user.role),
  };
}
