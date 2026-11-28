import "server-only";
import { z } from "zod";
import { ALL_OPS } from "./index";
import type { OpDef } from "./types";

type Json = Record<string, unknown>;

function jsonSchema(schema: z.ZodType): Json {
  try {
    return z.toJSONSchema(schema, { io: "input", unrepresentable: "any", target: "openapi-3.0" }) as Json;
  } catch {
    return { type: "object" };
  }
}

const ERROR = {
  description: "Error",
  content: {
    "application/json": {
      schema: {
        type: "object",
        required: ["error"],
        properties: { error: { type: "string" }, fields: { type: "object", additionalProperties: { type: "string" } } },
      },
    },
  },
};

function operation(op: OpDef, method: string, path: string) {
  const params = [...path.matchAll(/:(\w+)/g)].map((m) => m[1]);
  const schema = jsonSchema(op.input);
  const props = (schema.properties ?? {}) as Record<string, Json>;
  const required = new Set((schema.required as string[] | undefined) ?? []);
  const pathParams = params.map((p) => ({ name: p, in: "path", required: true, schema: props[p] ?? { type: "string" } }));
  const rest = Object.fromEntries(Object.entries(props).filter(([k]) => !params.includes(k)));
  const restRequired = [...required].filter((k) => !params.includes(k));
  const isQuery = method === "get" || method === "delete";
  const out: Json = {
    operationId: op.name,
    summary: op.title,
    description: op.description + (op.mcp && "none" in op.mcp ? "" : `\n\nMCP tool: \`${op.name}\`.`),
    tags: [op.name.split("_")[0]],
    security: [{ bearer: [op.scope] }, { session: [] }],
    "x-scope": op.scope,
    parameters: [
      ...pathParams,
      ...(isQuery ? Object.entries(rest).map(([name, s]) => ({ name, in: "query", required: restRequired.includes(name), schema: s })) : []),
    ],
    responses: {
      [String(("status" in op.http && op.http.status) || 200)]: { description: "OK", content: { "application/json": { schema: {} } } },
      "400": ERROR,
      "401": ERROR,
      "403": ERROR,
      "404": ERROR,
      "409": ERROR,
    },
  };
  if (!isQuery && Object.keys(rest).length) {
    out.requestBody = {
      required: restRequired.length > 0,
      content: { "application/json": { schema: { type: "object", properties: rest, ...(restRequired.length ? { required: restRequired } : {}) } } },
    };
  }
  return out;
}

/** Routes that are not ops (sign-in, account security, public endpoints), described by hand. */
const MANUAL: Record<string, Record<string, Json>> = {
  "/api/health": { get: { operationId: "health", summary: "Health check", tags: ["system"], security: [], responses: { "200": { description: "OK" } } } },
  "/api/auth/login": {
    post: {
      operationId: "auth_login",
      summary: "Sign in (sets the session cookie)",
      tags: ["account"],
      security: [],
      requestBody: { content: { "application/json": { schema: { type: "object", required: ["email", "password"], properties: { email: { type: "string" }, password: { type: "string" }, timeZone: { type: "string" } } } } } },
      responses: { "200": { description: "OK" }, "401": ERROR, "429": ERROR },
    },
  },
  "/api/auth/logout": { post: { operationId: "auth_logout", summary: "Sign out", tags: ["account"], responses: { "200": { description: "OK" } } } },
  "/api/me": {
    get: { operationId: "me_get", summary: "The signed-in user", tags: ["account"], responses: { "200": { description: "OK" } } },
    patch: { operationId: "me_update", summary: "Change name, email or time zone", tags: ["account"], responses: { "200": { description: "OK" }, "400": ERROR } },
  },
  "/api/me/password": { post: { operationId: "me_password", summary: "Change password (session only)", tags: ["account"], responses: { "200": { description: "OK" }, "400": ERROR } } },
  "/api/me/tokens": {
    get: { operationId: "token_list", summary: "Personal access tokens", tags: ["account"], responses: { "200": { description: "OK" } } },
    post: {
      operationId: "token_create",
      summary: "Create a personal access token (shown once)",
      tags: ["account"],
      requestBody: { content: { "application/json": { schema: { type: "object", required: ["name"], properties: { name: { type: "string" }, expiresInDays: { type: "integer", nullable: true }, scopes: { type: "array", items: { type: "string", enum: ["read", "write", "files", "admin"] } } } } } } },
      responses: { "201": { description: "Created" }, "400": ERROR, "403": ERROR },
    },
  },
  "/api/me/tokens/{id}": { delete: { operationId: "token_revoke", summary: "Revoke a token", tags: ["account"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "200": { description: "OK" } } } },
  "/api/calendar/feed/{token}.ics": {
    get: {
      operationId: "calendar_feed",
      summary: "Private iCal feed (the token in the URL is the credential)",
      tags: ["calendar"],
      security: [],
      parameters: [{ name: "token", in: "path", required: true, schema: { type: "string" } }],
      responses: { "200": { description: "text/calendar" }, "404": { description: "Unknown token" } },
    },
  },
  "/api/mcp": { post: { operationId: "mcp", summary: "MCP server (Streamable HTTP, JSON-RPC)", tags: ["system"], security: [{ bearer: [] }], responses: { "200": { description: "JSON-RPC response" }, "401": ERROR } } },
};

/** The OpenAPI 3 document, generated from the same op definitions (and Zod schemas) as the routes. */
export function openApiDocument(baseUrl: string) {
  const paths: Record<string, Record<string, Json>> = structuredClone(MANUAL);
  for (const op of ALL_OPS) {
    if ("none" in op.http) continue;
    const path = op.http.path.replace(/:(\w+)/g, "{$1}");
    const method = op.http.method.toLowerCase();
    paths[path] ??= {};
    paths[path][method] = operation(op, method, op.http.path);
  }
  return {
    openapi: "3.0.3",
    info: {
      title: "Study Tracker API",
      version: "2.0.0",
      description:
        "Every feature of Study Tracker. Authenticate with the browser session cookie or `Authorization: Bearer <token>` (a personal access token from Settings → AI connections, or an OAuth token). Tokens need the scope shown on each operation (`x-scope`). Errors are `{ error, fields? }`. Most operations are also MCP tools at /api/mcp with the same name.",
    },
    servers: [{ url: baseUrl }],
    components: {
      securitySchemes: {
        bearer: { type: "http", scheme: "bearer", description: "Personal access token (stp_…) or OAuth access token (sto_…)" },
        session: { type: "apiKey", in: "cookie", name: "study_session" },
      },
    },
    paths,
  };
}
