import "server-only";
import { calendarOps } from "./calendar";
import { catalogOps } from "./catalog";
import { fileOps } from "./files";
import { inboxOps } from "./inbox";
import { quizOps } from "./quiz";
import { studyOps } from "./study";
import type { OpDef } from "./types";

/** Every op of the app. REST, MCP and the OpenAPI document are generated from this list. */
export const ALL_OPS: OpDef[] = [...catalogOps, ...studyOps, ...calendarOps, ...fileOps, ...inboxOps, ...quizOps] as unknown as OpDef[];
