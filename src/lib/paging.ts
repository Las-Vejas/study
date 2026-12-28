/** Questions shown at once in the question log. */
export const QUESTIONS_PER_PAGE = 100;

/** Where a page starts. A page past the end becomes the last one, e.g. after its only row is deleted. */
export function pageOf(total: number, page: number, size: number) {
  const pages = Math.max(1, Math.ceil(total / size));
  const current = Math.min(Math.max(1, page), pages);
  return { page: current, pages, skip: (current - 1) * size };
}

/** The page number in a "?page=" parameter; 1 when it is missing or not a number. */
export function pageParam(value: string | string[] | undefined): number {
  return Math.trunc(Number(Array.isArray(value) ? value[0] : value)) || 1;
}
