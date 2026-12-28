import "server-only";
import { z } from "zod";
import { recallConnectSchema, recallFoldersSchema } from "@/lib/recall";
import * as recall from "../services/recall";
import { defineOp } from "./types";

const empty = z.object({});

export const recallOps = [
  defineOp({
    name: "settings_recall_get",
    title: "Recall connection",
    description: "Whether the user's Recall account (flashcards) is connected, which subject each Recall folder is logged under, when it was last read, and any problem.",
    scope: "read",
    input: empty,
    http: { method: "GET", path: "/api/settings/recall" },
    readOnly: true,
    uses: [recall.getRecall],
    run: (ctx) => recall.getRecall(ctx.user.id),
  }),
  defineOp({
    name: "settings_recall_connect",
    title: "Connect Recall",
    description: "Connect a Recall account with its API token, and log the time spent on flashcards as study sessions.",
    scope: "write",
    input: recallConnectSchema,
    http: { method: "PUT", path: "/api/settings/recall" },
    mcp: { none: "The API token is a secret and should not be pasted into a chat; connect in Settings." },
    uses: [recall.connectRecall],
    run: (ctx, input) => recall.connectRecall(ctx.user.id, input),
  }),
  defineOp({
    name: "settings_recall_folders",
    title: "Choose subjects for Recall folders",
    description: "Choose the subject that time in a Recall folder is logged under, or null to not log it. Sessions already logged stay as they are.",
    scope: "write",
    input: recallFoldersSchema,
    http: { method: "PATCH", path: "/api/settings/recall" },
    idempotent: true,
    uses: [recall.setRecallFolders],
    run: (ctx, input) => recall.setRecallFolders(ctx.user.id, input),
  }),
  defineOp({
    name: "settings_recall_disconnect",
    title: "Disconnect Recall",
    description: "Forget the Recall API token. Sessions that were logged stay. Confirm with the user first.",
    scope: "write",
    input: empty,
    http: { method: "DELETE", path: "/api/settings/recall" },
    destructive: true,
    uses: [recall.disconnectRecall],
    run: (ctx) => recall.disconnectRecall(ctx.user.id),
  }),
  defineOp({
    name: "data_recall_sync",
    title: "Log time from Recall",
    description: "Log new flashcard time from the connected Recall account as study sessions now. This also happens by itself, at most every 10 minutes, when the user opens Today, the timer or Progress. A session counts as finished 10 minutes after its last card.",
    scope: "write",
    input: empty,
    http: { method: "POST", path: "/api/recall/sync" },
    idempotent: true,
    uses: [recall.syncRecall],
    run: (ctx) => recall.syncRecall(ctx.user.id),
  }),
];
