import { NextResponse } from "next/server";
import { ApiError, route } from "@/server/api";
import { importQuestionsCsv } from "@/server/services/backup";

const MAX_BYTES = 5 * 1024 * 1024;

// Accepts multipart form data with a "file" field, JSON { "csv": "..." }, or a raw text/csv body.
export const POST = route(async (req, _ctx, user) => {
  let text: string;
  const type = req.headers.get("content-type") ?? "";
  if (type.includes("multipart/form-data")) {
    const file = (await req.formData()).get("file");
    if (!(file instanceof File)) throw new ApiError(400, "Choose a CSV file to import", { file: "Required" });
    if (file.size > MAX_BYTES) throw new ApiError(400, "File is larger than 5 MB", { file: "Too large" });
    text = await file.text();
  } else if (type.includes("application/json")) {
    const body = (await req.json().catch(() => ({}))) as { csv?: unknown };
    if (typeof body.csv !== "string") throw new ApiError(400, "Send { \"csv\": \"...\" }", { csv: "Required" });
    text = body.csv;
  } else {
    text = await req.text();
  }
  if (text.length > MAX_BYTES) throw new ApiError(400, "File is larger than 5 MB");
  return NextResponse.json(await importQuestionsCsv(user, text));
});
