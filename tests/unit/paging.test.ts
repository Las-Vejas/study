import { describe, expect, it } from "vitest";
import { pageOf, pageParam } from "@/lib/paging";

describe("pageOf", () => {
  it("splits rows into pages", () => {
    expect(pageOf(250, 1, 100)).toEqual({ page: 1, pages: 3, skip: 0 });
    expect(pageOf(250, 3, 100)).toEqual({ page: 3, pages: 3, skip: 200 });
    expect(pageOf(200, 2, 100)).toEqual({ page: 2, pages: 2, skip: 100 });
  });

  it("keeps the page within the ones that exist", () => {
    expect(pageOf(100, 2, 100)).toEqual({ page: 1, pages: 1, skip: 0 });
    expect(pageOf(0, 5, 100)).toEqual({ page: 1, pages: 1, skip: 0 });
    expect(pageOf(250, -1, 100).page).toBe(1);
  });

  it("reads the page from the address", () => {
    expect([undefined, "abc", "", "3", ["2", "5"]].map(pageParam)).toEqual([1, 1, 1, 3, 2]);
  });
});
