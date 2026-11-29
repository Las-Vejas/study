/** Accent colours the user can pick (Settings → Appearance). Stored per device in localStorage. */
export const ACCENTS = [
  { id: "crimson", label: "Crimson", swatch: "#b11226", swatchDark: "#c8162e" },
  { id: "tangerine", label: "Tangerine", swatch: "#c2410c", swatchDark: "#d9480f" },
  { id: "forest", label: "Forest", swatch: "#2f6b3d", swatchDark: "#3d8a50" },
  { id: "teal", label: "Teal", swatch: "#0f766e", swatchDark: "#13897f" },
  { id: "cobalt", label: "Cobalt", swatch: "#1d4ed8", swatchDark: "#2f5fe6" },
  { id: "plum", label: "Plum", swatch: "#86198f", swatchDark: "#a21caf" },
  { id: "graphite", label: "Graphite", swatch: "#262626", swatchDark: "#e5e5e5" },
] as const;

export type AccentId = (typeof ACCENTS)[number]["id"];

export const DEFAULT_ACCENT: AccentId = "crimson";
export const ACCENT_STORAGE_KEY = "study-accent";

export function isAccent(value: unknown): value is AccentId {
  return typeof value === "string" && ACCENTS.some((a) => a.id === value);
}

/**
 * Runs in <head> before first paint so the saved accent never flashes the default.
 * Kept tiny and dependency-free; mirrors applyAccent below.
 */
export const ACCENT_BOOT_SCRIPT = `try{var a=localStorage.getItem(${JSON.stringify(ACCENT_STORAGE_KEY)});if(a&&a!==${JSON.stringify(DEFAULT_ACCENT)}&&${JSON.stringify(ACCENTS.map((a) => a.id))}.indexOf(a)>-1)document.documentElement.setAttribute("data-accent",a)}catch(e){}`;

export function applyAccent(id: AccentId) {
  const root = document.documentElement;
  if (id === DEFAULT_ACCENT) root.removeAttribute("data-accent");
  else root.setAttribute("data-accent", id);
}
