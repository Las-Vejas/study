// Small fetch wrapper for client components. Throws ClientApiError with the
// API's { error, fields } payload so forms can show field messages.

export class ClientApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
    /** The whole error body, e.g. `current` on a timer conflict. */
    public body?: Record<string, unknown>,
  ) {
    super(message);
  }
}

export async function api<T = unknown>(url: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(url, {
    method: init.method ?? (init.body === undefined ? "GET" : "POST"),
    headers: init.body === undefined || init.body instanceof FormData ? undefined : { "Content-Type": "application/json" },
    body: init.body === undefined ? undefined : init.body instanceof FormData ? init.body : JSON.stringify(init.body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined" && !url.startsWith("/api/auth")) {
      // Session expired: reloading lets the proxy send us to the login page.
      window.location.reload();
    }
    throw new ClientApiError(res.status, data.error ?? `Request failed (${res.status})`, data.fields, data);
  }
  return data as T;
}
