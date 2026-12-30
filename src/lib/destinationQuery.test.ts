import { describe, expect, it } from "vitest";
import { parseDestinationQuery } from "./destinationQuery";

const parse = (query: string) =>
  parseDestinationQuery(new URLSearchParams(query));

const invalidFields = (query: string) =>
  parse(query).error?.issues.map((issue) => issue.path.join("."));

describe("parseDestinationQuery", () => {
  it("applies defaults", () => {
    expect(parse("").data).toEqual({
      sort: "name",
      order: "asc",
      page: 1,
      pageSize: 12,
    });
  });

  it("trims values and ignores blank ones", () => {
    const { data } = parse("search=%20peru%20&region=&minBudget=");

    expect(data?.search).toBe("peru");
    expect(data).not.toHaveProperty("region");
    expect(data).not.toHaveProperty("minBudget");
  });

  it.each([
    ["pageSize=abc", "pageSize"],
    ["pageSize=51", "pageSize"],
    ["page=0", "page"],
    ["sort=id", "sort"],
    ["costLevel=Cheap", "costLevel"],
    ["minBudget=200&maxBudget=100", "minBudget"],
  ])("rejects %s", (query, field) => {
    expect(invalidFields(query)).toContain(field);
  });
});
