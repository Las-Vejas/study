import "server-only";
import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import type { z } from "zod";
import { fieldErrors } from "@/lib/validation";
import { getCurrentUser, type CurrentUser } from "./auth";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export function jsonError(status: number, error: string, fields?: Record<string, string>) {
  return NextResponse.json(fields ? { error, fields } : { error }, { status });
}

export async function parseBody<S extends z.ZodType>(req: Request, schema: S): Promise<z.output<S>> {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, "Request body must be valid JSON");
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new ApiError(400, "Validation failed", fieldErrors(result.error));
  return result.data;
}

type Handler<C> = (req: Request, ctx: C, user: CurrentUser) => Promise<Response>;
type PublicHandler<C> = (req: Request, ctx: C) => Promise<Response>;

/**
 * Wraps a route handler for signed-in users: loads the user from the session
 * (the proxy only checks the cookie signature) and converts thrown errors into
 * the standard JSON error shape. `superadmin: true` limits it to superadmins.
 */
export function route<C>(handler: Handler<C>, opts: { superadmin?: boolean } = {}) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      const user = await getCurrentUser();
      if (!user) return jsonError(401, "Not signed in");
      if (opts.superadmin && user.role !== "SUPERADMIN") return jsonError(403, "Superadmin only");
      return await handler(req, ctx, user);
    } catch (err) {
      return toErrorResponse(err);
    }
  };
}

/** Same error handling for routes that do not need a session. */
export function publicRoute<C>(handler: PublicHandler<C>) {
  return async (req: Request, ctx: C): Promise<Response> => {
    try {
      return await handler(req, ctx);
    } catch (err) {
      return toErrorResponse(err);
    }
  };
}

export function toErrorResponse(err: unknown) {
  if (err instanceof ApiError) return jsonError(err.status, err.message, err.fields);
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      const target = (err.meta?.target as string[] | undefined) ?? [];
      const field = target.find((t) => t !== "subjectId" && t !== "userId") ?? target[0] ?? "_";
      return jsonError(409, "That value is already in use", { [field]: "Already in use" });
    }
    if (err.code === "P2025") return jsonError(404, "Not found");
    if (err.code === "P2003") return jsonError(409, "This record is still referenced by other data");
  }
  console.error(err);
  return jsonError(500, "Something went wrong");
}

export function notFound(what = "Record"): never {
  throw new ApiError(404, `${what} not found`);
}
