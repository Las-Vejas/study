import { generateToken, hashToken } from "@/lib/tokens";
import { effectiveScopes } from "@/lib/scopes";
import { audit } from "@/server/audit";
import { getCurrentUser } from "@/server/auth";
import { getBaseUrl } from "@/server/base-url";
import { db } from "@/server/db";
import { CODE_TTL_SECONDS, validateAuthorizeParams } from "@/server/oauth";

/**
 * The consent form on /oauth/authorize posts here. Approving creates a
 * one-time code and sends the browser back to the client's redirect URI.
 */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.redirect(new URL("/login", getBaseUrl(req)), 303);

  // Same-origin check on top of the SameSite=Lax session cookie.
  const origin = req.headers.get("origin");
  if (origin && origin !== getBaseUrl(req) && origin !== new URL(req.url).origin) {
    return new Response("Cross-site request refused", { status: 403 });
  }

  const form = await req.formData();
  const params = Object.fromEntries([...form.entries()].filter(([k]) => k !== "scope_choice").map(([k, v]) => [k, String(v)]));
  const result = await validateAuthorizeParams(params);
  if (!result.ok) {
    return result.redirect ? Response.redirect(result.redirect, 303) : new Response(result.message, { status: 400 });
  }
  const { request } = result;
  const target = new URL(request.redirectUri);
  if (request.state) target.searchParams.set("state", request.state);

  if (params.decision !== "approve") {
    target.searchParams.set("error", "access_denied");
    return Response.redirect(target.toString(), 303);
  }

  // The user may untick scopes on the consent screen; admin needs a superadmin.
  const chosen = form.getAll("scope_choice").map(String);
  const scopes = effectiveScopes(request.scopes.filter((s) => chosen.includes(s)), user.role);
  if (!scopes.length) {
    target.searchParams.set("error", "access_denied");
    target.searchParams.set("error_description", "No permissions were granted");
    return Response.redirect(target.toString(), 303);
  }
  const code = generateToken("stc");
  await db.oAuthCode.create({
    data: {
      codeHash: hashToken(code),
      clientId: request.clientId,
      userId: user.id,
      redirectUri: request.redirectUri,
      codeChallenge: request.codeChallenge,
      scope: scopes.join(" "),
      expiresAt: new Date(Date.now() + CODE_TTL_SECONDS * 1000),
    },
  });
  await audit("oauth.authorized", { userId: user.id, email: user.email, detail: request.clientName });
  target.searchParams.set("code", code);
  return Response.redirect(target.toString(), 303);
}
