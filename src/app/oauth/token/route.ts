import { hashToken, verifyPkce } from "@/lib/tokens";
import { effectiveScopes } from "@/lib/scopes";
import { db } from "@/server/db";
import { CORS_HEADERS, issueTokens, oauthError, readParams } from "@/server/oauth";

/** Token endpoint: authorization_code (with PKCE) and refresh_token grants. */
export async function POST(req: Request) {
  const p = await readParams(req);

  if (p.grant_type === "authorization_code") {
    if (!p.code || !p.code_verifier || !p.client_id) {
      return oauthError("invalid_request", "code, code_verifier and client_id are required");
    }
    const code = await db.oAuthCode.findUnique({ where: { codeHash: hashToken(p.code) }, include: { client: true } });
    if (!code || code.usedAt || code.expiresAt < new Date() || code.clientId !== p.client_id) {
      return oauthError("invalid_grant", "The code is invalid or expired");
    }
    if (p.redirect_uri && p.redirect_uri !== code.redirectUri) return oauthError("invalid_grant", "redirect_uri does not match");
    if (!verifyPkce(p.code_verifier, code.codeChallenge)) return oauthError("invalid_grant", "PKCE verification failed");
    // Single use: mark first, so a replayed code fails even under a race.
    const marked = await db.oAuthCode.updateMany({ where: { id: code.id, usedAt: null }, data: { usedAt: new Date() } });
    if (marked.count === 0) return oauthError("invalid_grant", "The code was already used");
    const user = await db.user.findUnique({ where: { id: code.userId } });
    if (!user || user.disabledAt) return oauthError("invalid_grant", "The account is not active");
    return issueTokens(user.id, code.clientId, code.client.name, effectiveScopes(code.scope.split(" "), user.role));
  }

  if (p.grant_type === "refresh_token") {
    if (!p.refresh_token) return oauthError("invalid_request", "refresh_token is required");
    const token = await db.accessToken.findUnique({
      where: { refreshTokenHash: hashToken(p.refresh_token) },
      include: { user: true, client: true },
    });
    if (
      !token ||
      token.revokedAt ||
      !token.clientId ||
      !token.client ||
      (p.client_id && p.client_id !== token.clientId) ||
      (token.refreshExpiresAt && token.refreshExpiresAt < new Date()) ||
      token.user.disabledAt
    ) {
      return oauthError("invalid_grant", "The refresh token is invalid or expired");
    }
    // Rotation: the old pair stops working once a new one is issued.
    await db.accessToken.update({ where: { id: token.id }, data: { revokedAt: new Date() } });
    // A refreshed token keeps the scopes the user granted.
    return issueTokens(token.userId, token.clientId, token.client.name, effectiveScopes(token.scopes, token.user.role));
  }

  return oauthError("unsupported_grant_type", "Use authorization_code or refresh_token");
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
