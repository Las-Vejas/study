import { dispatch } from "@/server/ops/http";

export const dynamic = "force-dynamic";

// Every API route defined as an op in src/server/ops. Routes with their own
// folder under src/app/api take precedence over this one.
export const GET = dispatch;
export const POST = dispatch;
export const PATCH = dispatch;
export const PUT = dispatch;
export const DELETE = dispatch;
