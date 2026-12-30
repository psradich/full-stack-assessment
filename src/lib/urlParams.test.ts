import { describe, expect, it } from "vitest";
import { updateParams } from "./urlParams";

describe("updateParams", () => {
  it("goes back to page 1 when the search changes", () => {
    expect(updateParams("page=3", { search: "peru" })).toBe("search=peru");
  });

  it("keeps the search when the page changes", () => {
    expect(updateParams("search=a", { page: "2" })).toBe("search=a&page=2");
  });

  it("removes empty values", () => {
    expect(updateParams("search=a&region=Asia", { search: "" })).toBe(
      "region=Asia",
    );
  });
});
