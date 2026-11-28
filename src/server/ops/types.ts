import type { z } from "zod";
import type { Scope } from "@/lib/scopes";

export interface OpUser {
  id: string;
  email: string;
  name: string;
  role: "USER" | "SUPERADMIN";
  timeZone: string;
}

export interface OpContext {
  user: OpUser;
  scopes: Scope[];
  baseUrl: string;
  via: "http" | "mcp";
}

export type HttpMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

export type McpContent =
  | { type: "text"; text: string }
  | { type: "image"; data: string; mimeType: string };

/** Return this from `toMcp` to send content blocks (e.g. page images) instead of JSON text. */
export class McpContentResult {
  constructor(public content: McpContent[]) {}
}

/**
 * One operation of the app. Each op is exposed as a REST route and an MCP tool
 * from this single definition, so both go through the same service function and
 * the same validation. An op opts out of one side only with a written reason.
 */
export interface OpDef<S extends z.ZodObject = z.ZodObject> {
  /** MCP tool name, e.g. "timer_start". The part before "_" is its group. */
  name: string;
  title: string;
  description: string;
  scope: Scope;
  input: S;
  /** REST route. Path params (":id") are merged into the input. */
  http: { method: HttpMethod; path: string; status?: number; contentType?: string } | { none: string };
  mcp?: { none: string };
  readOnly?: boolean;
  destructive?: boolean;
  idempotent?: boolean;
  /** The service functions this op calls; checked by the parity test. */
  uses: readonly unknown[];
  /** Subject to look topic names up in when the input does not name one (e.g. the running timer's). */
  refSubject?: (ctx: OpContext, input: z.output<S>) => Promise<string | null | undefined>;
  run: (ctx: OpContext, input: z.output<S>) => Promise<unknown>;
  /** Shapes the MCP result (friendlier names, images). Defaults to the run result as JSON. */
  toMcp?: (result: unknown, ctx: OpContext, input: z.output<S>) => unknown | Promise<unknown>;
  /** Raw HTTP response instead of JSON (downloads, iCal). */
  toHttp?: (result: unknown, ctx: OpContext) => Response | Promise<Response>;
}

export function defineOp<S extends z.ZodObject>(def: OpDef<S>): OpDef<S> {
  return def;
}
