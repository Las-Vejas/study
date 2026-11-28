import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { getBaseUrl } from "@/server/base-url";
import { authenticateBearer } from "@/server/bearer";
import { buildMcpServer } from "@/server/mcp";

export const dynamic = "force-dynamic";

/**
 * MCP endpoint (Streamable HTTP, stateless). Authenticate with
 * `Authorization: Bearer <token>`: a personal access token from Settings, or an
 * OAuth access token (claude.ai and other connectors get one automatically).
 */
async function handle(req: Request): Promise<Response> {
  const user = await authenticateBearer(req);
  if (!user) {
    const base = getBaseUrl(req);
    return Response.json(
      { error: "Missing or invalid access token" },
      {
        status: 401,
        headers: {
          // Tells MCP clients where to start the OAuth flow (RFC 9728).
          "WWW-Authenticate": `Bearer resource_metadata="${base}/.well-known/oauth-protected-resource/api/mcp"`,
        },
      },
    );
  }
  const server = buildMcpServer(user, getBaseUrl(req));
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await server.connect(transport);
  try {
    return await transport.handleRequest(req);
  } finally {
    // Stateless: nothing to keep between requests.
    void transport.close();
    void server.close();
  }
}

export const GET = handle;
export const POST = handle;
export const DELETE = handle;
