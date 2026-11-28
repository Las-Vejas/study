import { NextResponse } from "next/server";
import { generateToken, hashToken, tokenPreview } from "@/lib/tokens";
import { tokenCreateSchema } from "@/lib/validation";
import { normaliseScopes } from "@/lib/scopes";
import { ApiError, parseBody, route } from "@/server/api";
import { audit } from "@/server/audit";
import { db } from "@/server/db";

export const GET = route(async (_req, _ctx, user) => {
  const tokens = await db.accessToken.findMany({
    where: { userId: user.id, kind: "PERSONAL", revokedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, prefix: true, createdAt: true, lastUsedAt: true, expiresAt: true, scopes: true },
  });
  return NextResponse.json(tokens);
});

/** Creates a personal access token. The full token is only returned this once. */
export const POST = route(async (req, _ctx, user) => {
  const { name, expiresInDays, scopes: requested } = await parseBody(req, tokenCreateSchema);
  if (requested.includes("admin") && user.role !== "SUPERADMIN") throw new ApiError(403, "Only superadmins can create admin tokens", { scopes: "admin is for superadmins" });
  const scopes = normaliseScopes(requested);
  const token = generateToken("stp");
  const row = await db.accessToken.create({
    data: {
      userId: user.id,
      kind: "PERSONAL",
      name,
      tokenHash: hashToken(token),
      prefix: tokenPreview(token),
      expiresAt: expiresInDays ? new Date(Date.now() + expiresInDays * 86_400_000) : null,
      scopes,
    },
    select: { id: true, name: true, prefix: true, createdAt: true, expiresAt: true, scopes: true },
  });
  await audit("token.created", { userId: user.id, email: user.email, detail: name });
  return NextResponse.json({ ...row, token }, { status: 201 });
});
