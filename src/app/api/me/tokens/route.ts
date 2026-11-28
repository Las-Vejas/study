import { NextResponse } from "next/server";
import { generateToken, hashToken, tokenPreview } from "@/lib/tokens";
import { tokenCreateSchema } from "@/lib/validation";
import { parseBody, route } from "@/server/api";
import { audit } from "@/server/audit";
import { db } from "@/server/db";

export const GET = route(async (_req, _ctx, user) => {
  const tokens = await db.accessToken.findMany({
    where: { userId: user.id, kind: "PERSONAL", revokedAt: null },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, prefix: true, createdAt: true, lastUsedAt: true, expiresAt: true },
  });
  return NextResponse.json(tokens);
});

/** Creates a personal access token. The full token is only returned this once. */
export const POST = route(async (req, _ctx, user) => {
  const { name, expiresInDays } = await parseBody(req, tokenCreateSchema);
  const token = generateToken("stp");
  const row = await db.accessToken.create({
    data: {
      userId: user.id,
      kind: "PERSONAL",
      name,
      tokenHash: hashToken(token),
      prefix: tokenPreview(token),
      expiresAt: expiresInDays ? new Date(Date.now() + expiresInDays * 86_400_000) : null,
    },
    select: { id: true, name: true, prefix: true, createdAt: true, expiresAt: true },
  });
  await audit("token.created", { userId: user.id, email: user.email, detail: name });
  return NextResponse.json({ ...row, token }, { status: 201 });
});
