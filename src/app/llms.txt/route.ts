import { getBaseUrl } from "@/server/base-url";
import { llmsIndex } from "@/server/docs";

export function GET(req: Request) {
  return new Response(llmsIndex(getBaseUrl(req)), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
