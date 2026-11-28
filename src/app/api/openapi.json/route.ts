import { getBaseUrl } from "@/server/base-url";
import { openApiDocument } from "@/server/ops/openapi";

export const dynamic = "force-dynamic";

/** Public OpenAPI document for the whole API. */
export function GET(req: Request) {
  return Response.json(openApiDocument(getBaseUrl(req)), { headers: { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=300" } });
}
