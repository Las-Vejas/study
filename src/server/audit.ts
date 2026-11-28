import "server-only";
import { db } from "./db";
import { requestInfo } from "./auth";

/** Records an event for the superadmin activity log. Never throws. */
export async function audit(
  action: string,
  opts: { userId?: string | null; email?: string | null; detail?: string | null } = {},
) {
  try {
    const { ip } = await requestInfo().catch(() => ({ ip: null }));
    await db.auditLog.create({
      data: { action, userId: opts.userId ?? null, email: opts.email ?? null, detail: opts.detail?.slice(0, 500) ?? null, ip },
    });
  } catch (err) {
    console.error("audit log failed", err);
  }
}
