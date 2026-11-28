import { getBaseUrl } from "@/server/base-url";
import { CORS_HEADERS, OAUTH_SCOPES_SUPPORTED } from "@/server/oauth";

// RFC 8414 authorization server metadata.
export function GET(req: Request) {
  const base = getBaseUrl(req);
  return Response.json(
    {
      issuer: base,
      authorization_endpoint: `${base}/oauth/authorize`,
      token_endpoint: `${base}/oauth/token`,
      registration_endpoint: `${base}/oauth/register`,
      revocation_endpoint: `${base}/oauth/revoke`,
      response_types_supported: ["code"],
      grant_types_supported: ["authorization_code", "refresh_token"],
      code_challenge_methods_supported: ["S256"],
      token_endpoint_auth_methods_supported: ["none"],
      scopes_supported: OAUTH_SCOPES_SUPPORTED,
      service_documentation: `${base}/docs/mcp`,
    },
    { headers: CORS_HEADERS },
  );
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
