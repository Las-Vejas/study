import { getBaseUrl } from "@/server/base-url";
import { CORS_HEADERS, OAUTH_SCOPES_SUPPORTED } from "@/server/oauth";

// RFC 9728: tells MCP clients which authorization server protects /api/mcp.
export function GET(req: Request) {
  const base = getBaseUrl(req);
  return Response.json(
    {
      resource: `${base}/api/mcp`,
      authorization_servers: [base],
      scopes_supported: OAUTH_SCOPES_SUPPORTED,
      bearer_methods_supported: ["header"],
      resource_name: "Study Tracker",
      resource_documentation: `${base}/docs/mcp`,
    },
    { headers: CORS_HEADERS },
  );
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
