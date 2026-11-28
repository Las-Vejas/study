/**
 * router.refresh() re-fetches the page from the server. Offline that fetch
 * fails and Next falls back to a full page load, which shows the browser's
 * offline error. Skip it then; the sync after reconnecting refreshes instead.
 */
export function refreshIfOnline(router: { refresh: () => void }) {
  if (typeof navigator === "undefined" || navigator.onLine) router.refresh();
}
