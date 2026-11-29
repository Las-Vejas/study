/**
 * Colours for subjects that have none saved. Picked from the subject's name so a subject keeps
 * the same colour everywhere, and kept clear of red so it never reads as the accent or an alert.
 */
const FALLBACK_SUBJECT_COLOURS = ["#2563eb", "#0891b2", "#059669", "#65a30d", "#d97706", "#7c3aed", "#db2777", "#475569"];

export function subjectColour(subject: { colour?: string | null; name?: string | null }): string {
  if (subject.colour) return subject.colour;
  const name = subject.name ?? "";
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return FALLBACK_SUBJECT_COLOURS[Math.abs(hash) % FALLBACK_SUBJECT_COLOURS.length];
}
