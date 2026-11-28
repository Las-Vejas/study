import "server-only";
import { generateToken, hashToken, tokenPreview } from "@/lib/tokens";
import { parseScopeParam, type Scope } from "@/lib/scopes";
import { db } from "./db";

export const ACCESS_TOKEN_TTL_SECONDS = 60 * 60; // 1 hour
export const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
export const CODE_TTL_SECONDS = 5 * 60;
/** Scopes a client may ask for; "mcp" (used before scopes existed) means the defaults. */
export const OAUTH_SCOPES_SUPPORTED = ["read", "write", "files", "admin"];

export const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, MCP-Protocol-Version",
};

/** OAuth error response (RFC 6749 section 5.2). */
export function oauthError(error: string, description: string, status = 400) {
  return Response.json({ error, error_description: description }, { status, headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } });
}

/** Issues an access + refresh token pair for an OAuth client. */
export async function issueTokens(userId: string, clientId: string, clientName: string, scopes: string[]) {
  const accessToken = generateToken("sto");
  const refreshToken = generateToken("str");
  const now = Date.now();
  await db.accessToken.create({
    data: {
      userId,
      kind: "OAUTH",
      name: clientName,
      clientId,
      tokenHash: hashToken(accessToken),
      prefix: tokenPreview(accessToken),
      refreshTokenHash: hashToken(refreshToken),
      expiresAt: new Date(now + ACCESS_TOKEN_TTL_SECONDS * 1000),
      refreshExpiresAt: new Date(now + REFRESH_TOKEN_TTL_SECONDS * 1000),
      scopes,
    },
  });
  return Response.json(
    {
      access_token: accessToken,
      token_type: "Bearer",
      expires_in: ACCESS_TOKEN_TTL_SECONDS,
      refresh_token: refreshToken,
      scope: scopes.join(" "),
    },
    { headers: { ...CORS_HEADERS, "Cache-Control": "no-store" } },
  );
}

/** Reads form-encoded or JSON bodies (clients differ). */
export async function readParams(req: Request): Promise<Record<string, string>> {
  const type = req.headers.get("content-type") ?? "";
  if (type.includes("application/json")) {
    const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(body).map(([k, v]) => [k, String(v)]));
  }
  const text = await req.text();
  return Object.fromEntries(new URLSearchParams(text));
}

export interface AuthorizeRequest {
  clientId: string;
  clientName: string;
  redirectUri: string;
  state: string | null;
  codeChallenge: string;
  /** Requested scopes (defaults when the client asks for none or for "mcp"). */
  scopes: Scope[];
}

/**
 * Validates /oauth/authorize parameters. Errors that cannot be sent back to the
 * client (unknown client or redirect URI) are returned as a message to show.
 */
export async function validateAuthorizeParams(
  params: Record<string, string | undefined>,
): Promise<{ ok: true; request: AuthorizeRequest } | { ok: false; message: string; redirect?: string }> {
  const clientId = params.client_id;
  const redirectUri = params.redirect_uri;
  if (!clientId) return { ok: false, message: "Missing client_id." };
  const client = await db.oAuthClient.findUnique({ where: { id: clientId } });
  if (!client) return { ok: false, message: "Unknown application. Try connecting again from your AI app." };
  const uri = redirectUri ?? (client.redirectUris.length === 1 ? client.redirectUris[0] : undefined);
  if (!uri || !client.redirectUris.includes(uri)) {
    return { ok: false, message: "The redirect address does not match the one this application registered." };
  }
  const back = (error: string, description: string) => {
    const u = new URL(uri);
    u.searchParams.set("error", error);
    u.searchParams.set("error_description", description);
    if (params.state) u.searchParams.set("state", params.state);
    return u.toString();
  };
  if (params.response_type !== "code") {
    return { ok: false, message: "Unsupported response type.", redirect: back("unsupported_response_type", "Only code is supported") };
  }
  if (!params.code_challenge || (params.code_challenge_method ?? "plain") !== "S256") {
    return { ok: false, message: "PKCE (S256) is required.", redirect: back("invalid_request", "PKCE with S256 is required") };
  }
  return {
    ok: true,
    request: {
      clientId,
      clientName: client.name,
      redirectUri: uri,
      state: params.state ?? null,
      codeChallenge: params.code_challenge,
      scopes: parseScopeParam(params.scope),
    },
  };
}
