import "server-only";
import { NextResponse } from "next/server";
import { ApiError, jsonError, toErrorResponse } from "../api";
import { getBaseUrl } from "../base-url";
import { authenticateRequest } from "../request-auth";
import { ALL_OPS } from "./index";
import { runOp } from "./run";
import type { HttpMethod, OpDef } from "./types";

interface Compiled {
  op: OpDef;
  method: HttpMethod;
  regex: RegExp;
  keys: string[];
}

function compile(path: string) {
  const keys: string[] = [];
  const pattern = path
    .split("/")
    .map((seg) => {
      if (seg.startsWith(":")) {
        keys.push(seg.slice(1));
        return "([^/]+)";
      }
      return seg.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  return { regex: new RegExp(`^${pattern}/?$`), keys };
}

let table: Compiled[] | null = null;
function routes(): Compiled[] {
  if (!table) {
    table = ALL_OPS.flatMap((op) => {
      if ("none" in op.http) return [];
      const { regex, keys } = compile(op.http.path);
      return [{ op, method: op.http.method, regex, keys }];
    });
    // Static paths win over parameters: /api/files/usage before /api/files/:id.
    table.sort((a, b) => a.keys.length - b.keys.length);
  }
  return table;
}

export function matchOp(method: string, pathname: string) {
  let pathMatched = false;
  for (const r of routes()) {
    const m = r.regex.exec(pathname);
    if (!m) continue;
    pathMatched = true;
    if (r.method !== method) continue;
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    return { op: r.op, params, pathMatched };
  }
  return { op: null, params: {}, pathMatched };
}

async function readInput(req: Request, params: Record<string, string>) {
  const url = new URL(req.url);
  const query = Object.fromEntries(url.searchParams);
  if (req.method === "GET" || req.method === "DELETE") return { ...query, ...params };
  const text = await req.text();
  let body: unknown = {};
  if (text.trim()) {
    try {
      body = JSON.parse(text);
    } catch {
      throw new ApiError(400, "Request body must be valid JSON");
    }
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) throw new ApiError(400, "Request body must be a JSON object");
  return { ...query, ...(body as object), ...params };
}

/** Handles every /api route that is defined as an op (see src/server/ops). */
export async function dispatch(req: Request): Promise<Response> {
  try {
    const { pathname } = new URL(req.url);
    const { op, params, pathMatched } = matchOp(req.method, pathname);
    if (!op) return pathMatched ? jsonError(405, "Method not allowed") : jsonError(404, "Not found");
    const auth = await authenticateRequest(req);
    if (!auth) return jsonError(401, "Not signed in");
    const ctx = { user: auth.user, scopes: auth.scopes, baseUrl: getBaseUrl(req), via: "http" as const };
    const input = await readInput(req, params);
    const result = await runOp(op, ctx, input);
    if (op.toHttp) return await op.toHttp(result, ctx);
    const status = "none" in op.http ? 200 : (op.http.status ?? 200);
    return NextResponse.json(result ?? null, { status });
  } catch (err) {
    return toErrorResponse(err);
  }
}
