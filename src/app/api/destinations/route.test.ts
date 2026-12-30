import { describe, expect, it, vi } from "vitest";
import { GET } from "./route";

vi.mock("../../../db/destinations", () => ({
  findDestinations: vi.fn().mockRejectedValue(new Error("secret detail")),
}));

const get = (query = "") =>
  GET(new Request(`http://localhost/api/destinations${query}`));

describe("GET /api/destinations errors", () => {
  it("returns 400 naming the invalid field", async () => {
    const response = await get("?page=abc");
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error.fields[0].field).toBe("page");
  });

  it("returns 500 without internal details", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    const response = await get();

    expect(response.status).toBe(500);
    expect(await response.text()).not.toContain("secret detail");
  });
});
