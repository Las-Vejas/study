import "server-only";
import { calendarOps } from "./calendar";
import { studyOps } from "./study";
import type { OpDef } from "./types";

/** Every op of the app. REST, MCP and the OpenAPI document are generated from this list. */
export const ALL_OPS: OpDef[] = [...studyOps, ...calendarOps] as unknown as OpDef[];
