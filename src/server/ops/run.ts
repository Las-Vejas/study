import "server-only";
import { hasScope } from "@/lib/scopes";
import { ApiError } from "../api";
import { resolveRefs } from "../refs";
import type { OpContext, OpDef } from "./types";

/** Validates the input, checks the scope, resolves names to ids and runs the op. */
export async function runOp(op: OpDef, ctx: OpContext, raw: unknown): Promise<unknown> {
  if (op.scope === "admin" && ctx.user.role !== "SUPERADMIN") throw new ApiError(403, "Superadmin only");
  if (!hasScope(ctx.scopes, op.scope)) throw new ApiError(403, `This token needs the "${op.scope}" scope`);
  const input = op.input.parse(raw ?? {});
  const fallbackSubject = op.refSubject ? await op.refSubject(ctx, input) : undefined;
  await resolveRefs(ctx.user.id, input, fallbackSubject ?? undefined);
  return op.run(ctx, input);
}
