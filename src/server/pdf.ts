import "server-only";
// PDF pages to PNG (for Claude and the in-app viewer) and text extraction,
// using Poppler's command-line tools (pdftoppm, pdftotext, pdfinfo). The PDF
// and rendered pages are cached in the temp directory, keyed by file id.
import { execFile } from "node:child_process";
import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { ApiError } from "./api";

const run = promisify(execFile);
const CACHE_DIR = path.join(tmpdir(), "study-tracker-pdf");
const MAX_CACHE_BYTES = 500 * 1024 * 1024;

async function exists(p: string) {
  return stat(p).then(() => true).catch(() => false);
}

function toolError(err: unknown): never {
  const code = (err as { code?: string }).code;
  if (code === "ENOENT") throw new ApiError(503, "PDF tools (Poppler) are not installed on this server");
  throw new ApiError(422, "This PDF could not be read");
}

/** Writes the PDF to the cache once and returns its path. */
async function cachedPdf(fileId: string, load: () => Promise<Buffer>): Promise<string> {
  const dir = path.join(CACHE_DIR, fileId);
  const pdf = path.join(dir, "file.pdf");
  if (!(await exists(pdf))) {
    await mkdir(dir, { recursive: true });
    await writeFile(pdf, await load());
    void pruneCache();
  }
  return pdf;
}

export async function pdfPageCount(fileId: string, load: () => Promise<Buffer>): Promise<number> {
  const pdf = await cachedPdf(fileId, load);
  try {
    const { stdout } = await run("pdfinfo", [pdf]);
    const m = /^Pages:\s+(\d+)/m.exec(stdout);
    return m ? Number(m[1]) : 1;
  } catch (err) {
    toolError(err);
  }
}

/** PNG of one page, scaled to `width` pixels wide. */
export async function renderPdfPage(fileId: string, page: number, width: number, load: () => Promise<Buffer>): Promise<Buffer> {
  const pdf = await cachedPdf(fileId, load);
  const out = path.join(CACHE_DIR, fileId, `p${page}-w${width}`);
  if (!(await exists(`${out}.png`))) {
    try {
      await run("pdftoppm", ["-png", "-f", String(page), "-l", String(page), "-scale-to-x", String(width), "-scale-to-y", "-1", "-singlefile", pdf, out]);
    } catch (err) {
      toolError(err);
    }
  }
  return readFile(`${out}.png`);
}

/** Text layer of the given pages (empty for scanned pages without one). */
export async function pdfText(fileId: string, from: number, to: number, load: () => Promise<Buffer>): Promise<string> {
  const pdf = await cachedPdf(fileId, load);
  try {
    const { stdout } = await run("pdftotext", ["-layout", "-f", String(from), "-l", String(to), pdf, "-"], { maxBuffer: 20 * 1024 * 1024 });
    return stdout.replace(/\f/g, "\n\n").trim();
  } catch (err) {
    toolError(err);
  }
}

export async function forgetPdf(fileId: string) {
  await rm(path.join(CACHE_DIR, fileId), { recursive: true, force: true });
}

/** Keeps the cache under MAX_CACHE_BYTES by removing the least recently written files. */
async function pruneCache() {
  try {
    const dirs = await readdir(CACHE_DIR);
    const entries: { dir: string; size: number; mtime: number }[] = [];
    for (const d of dirs) {
      const files = await readdir(path.join(CACHE_DIR, d)).catch(() => []);
      let size = 0;
      let mtime = 0;
      for (const f of files) {
        const s = await stat(path.join(CACHE_DIR, d, f)).catch(() => null);
        if (s) {
          size += s.size;
          mtime = Math.max(mtime, s.mtimeMs);
        }
      }
      entries.push({ dir: d, size, mtime });
    }
    let total = entries.reduce((a, e) => a + e.size, 0);
    for (const e of entries.sort((a, b) => a.mtime - b.mtime)) {
      if (total <= MAX_CACHE_BYTES) break;
      await forgetPdf(e.dir);
      total -= e.size;
    }
  } catch {}
}
