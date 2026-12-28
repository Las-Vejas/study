import "server-only";
import { z } from "zod";
import { bracketConnectSchema } from "@/lib/bracket";
import * as bracket from "../services/bracket";
import { defineOp } from "./types";

const empty = z.object({});

export const bracketOps = [
  defineOp({
    name: "settings_bracket_get",
    title: "Bracket connection",
    description: "Whether the user's Bracket account (past papers) is connected, when it was last copied, how many questions came from it, and any problem.",
    scope: "read",
    input: empty,
    http: { method: "GET", path: "/api/settings/bracket" },
    readOnly: true,
    uses: [bracket.getBracket],
    run: (ctx) => bracket.getBracket(ctx.user.id),
  }),
  defineOp({
    name: "settings_bracket_connect",
    title: "Connect Bracket",
    description: "Connect a Bracket account with its API key, and copy its scored questions into the question log.",
    scope: "write",
    input: bracketConnectSchema,
    http: { method: "PUT", path: "/api/settings/bracket" },
    mcp: { none: "The API key is a secret and should not be pasted into a chat; connect in Settings." },
    uses: [bracket.connectBracket],
    run: (ctx, input) => bracket.connectBracket(ctx.user.id, input.key),
  }),
  defineOp({
    name: "settings_bracket_disconnect",
    title: "Disconnect Bracket",
    description: "Forget the Bracket API key. Questions that were copied stay in the log. Confirm with the user first.",
    scope: "write",
    input: empty,
    http: { method: "DELETE", path: "/api/settings/bracket" },
    destructive: true,
    uses: [bracket.disconnectBracket],
    run: (ctx) => bracket.disconnectBracket(ctx.user.id),
  }),
  defineOp({
    name: "data_bracket_sync",
    title: "Copy from Bracket",
    description: "Copy new and changed scores from the connected Bracket account into the question log now. This also happens by itself, at most once an hour, when the user opens the question log or Progress.",
    scope: "write",
    input: empty,
    http: { method: "POST", path: "/api/bracket/sync" },
    idempotent: true,
    uses: [bracket.syncBracket],
    run: (ctx) => bracket.syncBracket(ctx.user.id),
  }),
];
