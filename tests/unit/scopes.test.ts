import { describe, expect, it } from "vitest";
import { z } from "zod";
import { DEFAULT_SCOPES, effectiveScopes, hasScope, parseScopeParam } from "@/lib/scopes";
import { runOp } from "@/server/ops/run";
import { defineOp, type OpContext } from "@/server/ops/types";

const user = (role: "USER" | "SUPERADMIN") => ({ id: "u", email: "u@example.com", name: "U", role, timeZone: "UTC" });
const ctx = (scopes: string[], role: "USER" | "SUPERADMIN" = "USER"): OpContext => ({
  user: user(role),
  scopes: effectiveScopes(scopes, role),
  baseUrl: "",
  via: "mcp",
});
const op = (scope: "read" | "write" | "files" | "admin") =>
  defineOp({ name: `x_${scope}`, title: "x", description: "x", scope, input: z.object({}), http: { method: "GET", path: "/x" }, uses: [() => 1], run: async () => "ran" });

describe("scopes", () => {
  it("parses OAuth scope parameters; old 'mcp' and empty mean the defaults", () => {
    expect(parseScopeParam("mcp")).toEqual(DEFAULT_SCOPES);
    expect(parseScopeParam(undefined)).toEqual(DEFAULT_SCOPES);
    expect(parseScopeParam("files read bogus")).toEqual(["read", "files"]);
  });

  it("never gives admin to a non-superadmin, whatever the token says", () => {
    expect(effectiveScopes(["read", "admin"], "USER")).toEqual(["read"]);
    expect(effectiveScopes(["read", "admin"], "SUPERADMIN")).toEqual(["read", "admin"]);
    expect(hasScope(["read"], "write")).toBe(false);
  });

  it("refuses an op without the needed scope", async () => {
    await expect(runOp(op("write"), ctx(["read"]), {})).rejects.toMatchObject({ status: 403 });
    await expect(runOp(op("files"), ctx(["read", "write"]), {})).rejects.toMatchObject({ status: 403 });
    await expect(runOp(op("read"), ctx(["read"]), {})).resolves.toBe("ran");
  });

  it("limits admin ops to superadmins with the admin scope", async () => {
    await expect(runOp(op("admin"), ctx(["read", "write", "files", "admin"], "USER"), {})).rejects.toMatchObject({ status: 403 });
    await expect(runOp(op("admin"), ctx(["read", "write"], "SUPERADMIN"), {})).rejects.toMatchObject({ status: 403 });
    await expect(runOp(op("admin"), ctx(["admin"], "SUPERADMIN"), {})).resolves.toBe("ran");
  });
});
