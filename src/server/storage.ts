import "server-only";
// S3-compatible object storage (Cloudflare R2 in production, MinIO locally),
// spoken to with signed fetch requests. Uses path-style URLs:
// <endpoint>/<bucket>/<key>, which both R2 and MinIO accept.
import { AwsClient } from "aws4fetch";
import { ApiError } from "./api";

interface StorageConfig {
  endpoint: string;
  publicEndpoint: string;
  region: string;
  bucket: string;
  client: AwsClient;
}

let cached: StorageConfig | null | undefined;

export function storageConfig(): StorageConfig | null {
  if (cached !== undefined) return cached;
  const { S3_ENDPOINT, S3_PUBLIC_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env;
  if (!S3_ENDPOINT || !S3_BUCKET || !S3_ACCESS_KEY_ID || !S3_SECRET_ACCESS_KEY) {
    cached = null;
    return null;
  }
  const region = S3_REGION || "auto";
  cached = {
    endpoint: S3_ENDPOINT.replace(/\/+$/, ""),
    publicEndpoint: (S3_PUBLIC_ENDPOINT || S3_ENDPOINT).replace(/\/+$/, ""),
    region,
    bucket: S3_BUCKET,
    client: new AwsClient({ accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY, service: "s3", region }),
  };
  return cached;
}

export function requireStorage(): StorageConfig {
  const c = storageConfig();
  if (!c) throw new ApiError(503, "File storage is not configured on this server (S3_* environment variables)");
  return c;
}

const encodeKey = (key: string) => key.split("/").map(encodeURIComponent).join("/");
const objectUrl = (base: string, c: StorageConfig, key: string) => `${base}/${c.bucket}/${encodeKey(key)}`;

/** A URL the browser can PUT the file to directly. The content type is part of the signature. */
export async function presignPut(key: string, contentType: string, expiresSeconds = 900): Promise<string> {
  const c = requireStorage();
  const url = new URL(objectUrl(c.publicEndpoint, c, key));
  url.searchParams.set("X-Amz-Expires", String(expiresSeconds));
  const signed = await c.client.sign(new Request(url, { method: "PUT", headers: { "content-type": contentType } }), {
    aws: { signQuery: true },
  });
  return signed.url;
}

/** A short-lived download URL that names the file. */
export async function presignGet(key: string, filename: string, expiresSeconds = 300, inline = false): Promise<string> {
  const c = requireStorage();
  const url = new URL(objectUrl(c.publicEndpoint, c, key));
  url.searchParams.set("X-Amz-Expires", String(expiresSeconds));
  url.searchParams.set(
    "response-content-disposition",
    `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(filename)}`,
  );
  const signed = await c.client.sign(new Request(url, { method: "GET" }), { aws: { signQuery: true } });
  return signed.url;
}

export async function headObject(key: string): Promise<{ size: number; contentType: string | null } | null> {
  const c = requireStorage();
  const res = await c.client.fetch(objectUrl(c.endpoint, c, key), { method: "HEAD" });
  if (res.status === 404) return null;
  if (!res.ok) throw new ApiError(502, `Storage error (${res.status})`);
  return { size: Number(res.headers.get("content-length") ?? 0), contentType: res.headers.get("content-type") };
}

export async function getObject(key: string): Promise<Response> {
  const c = requireStorage();
  const res = await c.client.fetch(objectUrl(c.endpoint, c, key));
  if (res.status === 404) throw new ApiError(404, "The file is missing from storage");
  if (!res.ok) throw new ApiError(502, `Storage error (${res.status})`);
  return res;
}

export async function getObjectBytes(key: string): Promise<Buffer> {
  return Buffer.from(await (await getObject(key)).arrayBuffer());
}

export async function deleteObject(key: string): Promise<void> {
  const c = requireStorage();
  const res = await c.client.fetch(objectUrl(c.endpoint, c, key), { method: "DELETE" });
  if (!res.ok && res.status !== 404) throw new ApiError(502, `Storage error (${res.status})`);
}

/** For the superadmin dashboard: can we reach the bucket, and how fast. */
export async function storageHealth(): Promise<{ configured: boolean; ok: boolean; latencyMs: number | null; message?: string }> {
  const c = storageConfig();
  if (!c) return { configured: false, ok: false, latencyMs: null, message: "Not configured" };
  const start = Date.now();
  try {
    const res = await c.client.fetch(`${c.endpoint}/${c.bucket}?list-type=2&max-keys=1`, { signal: AbortSignal.timeout(5000) });
    return { configured: true, ok: res.ok, latencyMs: Date.now() - start, message: res.ok ? undefined : `HTTP ${res.status}` };
  } catch (err) {
    return { configured: true, ok: false, latencyMs: null, message: err instanceof Error ? err.message : "Unreachable" };
  }
}
