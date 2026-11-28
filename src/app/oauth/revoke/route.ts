import { hashToken } from "@/lib/tokens";
import { db } from "@/server/db";
import { CORS_HEADERS, readParams } from "@/server/oauth";

/** RFC 7009: revoke an access or refresh token. Always answers 200. */
export async function POST(req: Request) {
  const { token } = await readParams(req);
  if (token) {
    const h = hashToken(token);
    await db.accessToken.updateMany({
      where: { OR: [{ tokenHash: h }, { refreshTokenHash: h }], revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
  return new Response(null, { status: 200, headers: CORS_HEADERS });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
