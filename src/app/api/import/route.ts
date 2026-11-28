import { NextResponse } from "next/server";
import { importRows, parseCsv } from "@/lib/csv";
import { ApiError, route } from "@/server/api";
import { audit } from "@/server/audit";
import { prismaImportStore } from "@/server/import-store";

const MAX_BYTES = 5 * 1024 * 1024;

// Accepts multipart form data with a "file" field, or a raw text/csv body.
export const POST = route(async (req, _ctx, user) => {
  let text: string;
  const type = req.headers.get("content-type") ?? "";
  if (type.includes("multipart/form-data")) {
    const file = (await req.formData()).get("file");
    if (!(file instanceof File)) throw new ApiError(400, "Choose a CSV file to import", { file: "Required" });
    if (file.size > MAX_BYTES) throw new ApiError(400, "File is larger than 5 MB", { file: "Too large" });
    text = await file.text();
  } else {
    text = await req.text();
    if (text.length > MAX_BYTES) throw new ApiError(400, "File is larger than 5 MB");
  }
  const { rows, error } = parseCsv(text);
  if (error) throw new ApiError(400, error, { file: error });
  const result = await importRows(rows, prismaImportStore(user.id));
  await audit("data.import", {
    userId: user.id,
    email: user.email,
    detail: `${rows.length} rows, ${result.errors.length} errors`,
  });
  return NextResponse.json({ rows: rows.length, ...result });
});
