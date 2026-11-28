import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/constants";
import { verifySessionToken } from "@/lib/session";

// Paths that work without a session cookie.
const PUBLIC_PATHS = new Set([
  "/login",
  "/api/health",
  "/api/auth/login",
  // MCP uses bearer tokens, checked inside the route.
  "/api/mcp",
  // OAuth endpoints used by MCP clients such as claude.ai (no browser session).
  "/oauth/token",
  "/oauth/register",
  "/oauth/revoke",
  // Docs are public so people and agents can read them.
  "/docs",
  "/llms.txt",
  "/llms-full.txt",
  "/api/openapi.json",
  // PWA files must load before sign-in.
  "/manifest.webmanifest",
  "/sw.js",
  "/offline",
]);
// The calendar feed is protected by the secret token in its URL.
const PUBLIC_PREFIXES = ["/.well-known/", "/docs/", "/api/docs/", "/api/calendar/feed/"];

function isPublic(pathname: string) {
  return PUBLIC_PATHS.has(pathname) || PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
}

/**
 * Cheap first check: the cookie must be correctly signed and not expired.
 * Pages and routes then load the session from the database (it may have been
 * revoked, or the user disabled), see src/server/auth.ts.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (isPublic(pathname)) return NextResponse.next();
  // API calls with a bearer token are authenticated inside the route.
  if (pathname.startsWith("/api/") && /^Bearer\s/i.test(request.headers.get("authorization") ?? "")) {
    return NextResponse.next();
  }

  const secret = process.env.SESSION_SECRET ?? "";
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const ok = secret.length >= 16 && (await verifySessionToken(token, secret));
  if (ok) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const url = new URL("/login", request.url);
  if (pathname !== "/") url.searchParams.set("next", pathname + search);
  return NextResponse.redirect(url);
}

export const config = {
  // Everything except Next.js internals and static files.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|.*\\.(?:png|jpg|svg|ico|webmanifest)$).*)"],
};
