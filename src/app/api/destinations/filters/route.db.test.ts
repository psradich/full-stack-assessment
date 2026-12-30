// Needs a migrated and seeded database: npm run test:db
import { describe, expect, it } from "vitest";
import { GET } from "./route";

describe("GET /api/destinations/filters", () => {
  it("returns each option once, sorted", async () => {
    const response = await GET();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.regions).toEqual([
      "Africa",
      "Asia",
      "Europe",
      "North America",
      "Oceania",
      "South America",
    ]);
    expect(body.activities).toContain("Surfing");
    expect(new Set(body.activities).size).toBe(body.activities.length);
    expect(body.costLevels).toEqual([
      "Budget",
      "Moderate",
      "Premium",
      "Luxury",
    ]);
  });
});
