import { isAllowedRedirectUri } from "@/lib/tokens";
import { audit } from "@/server/audit";
import { db } from "@/server/db";
import { CORS_HEADERS, oauthError } from "@/server/oauth";

/**
 * Dynamic client registration (RFC 7591). MCP clients such as claude.ai call
 * this to get a client_id. Only public clients (PKCE, no secret) are supported.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { redirect_uris?: unknown; client_name?: unknown } | null;
  if (!body) return oauthError("invalid_client_metadata", "Body must be JSON");
  const uris = Array.isArray(body.redirect_uris) ? body.redirect_uris.filter((u): u is string => typeof u === "string") : [];
  if (uris.length === 0 || uris.length > 10) return oauthError("invalid_redirect_uri", "Give 1 to 10 redirect_uris");
  const bad = uris.find((u) => !isAllowedRedirectUri(u));
  if (bad) return oauthError("invalid_redirect_uri", `Redirect URI not allowed: ${bad} (use https, or http on localhost)`);
  const name = typeof body.client_name === "string" && body.client_name.trim() ? body.client_name.trim().slice(0, 100) : "MCP client";

  const client = await db.oAuthClient.create({ data: { name, redirectUris: uris } });
  await audit("oauth.client_registered", { detail: `${name} (${client.id})` });
  return Response.json(
    {
      client_id: client.id,
      client_name: client.name,
      redirect_uris: client.redirectUris,
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
      client_id_issued_at: Math.floor(client.createdAt.getTime() / 1000),
    },
    { status: 201, headers: CORS_HEADERS },
  );
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
