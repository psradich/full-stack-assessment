// Needs a migrated and seeded database: npm run test:db
import { describe, expect, it } from "vitest";
import { GET } from "./route";

async function get(query = "") {
  const response = await GET(
    new Request(`http://localhost/api/destinations?${query}`),
  );
  expect(response.status).toBe(200);

  return response.json() as Promise<{
    data: {
      name: string;
      country: string;
      region: string;
      activities: string[];
      averageDailyBudget: number;
    }[];
    pagination: { total: number; totalPages: number };
  }>;
}

const names = async (query: string) =>
  (await get(query)).data.map((destination) => destination.name);

describe("GET /api/destinations", () => {
  it("returns a page with totals", async () => {
    const { data, pagination } = await get();

    expect(data).toHaveLength(12);
    expect(pagination).toMatchObject({ total: 15, totalPages: 2 });
    expect(Array.isArray(data[0].activities)).toBe(true);
  });

  it("searches name and country, ignoring case", async () => {
    expect(await names("search=PERU")).toEqual(["Cusco", "Machu Picchu"]);
  });

  it("treats wildcard characters literally", async () => {
    expect(await names("search=%25")).toEqual([]);
  });

  it("filters by activity", async () => {
    expect(await names("activity=Surfing")).toEqual(["Bali"]);
  });

  it("combines filters", async () => {
    expect(await names("region=Asia&costLevel=Budget&maxBudget=75")).toEqual([
      "Bali",
    ]);
  });

  it("sorts before paginating", async () => {
    const query = "sort=averageDailyBudget&order=desc&pageSize=2";

    expect(await names(query)).toEqual([
      "Swiss Alps",
      "Serengeti National Park",
    ]);
  });

  it("returns an empty list past the last page", async () => {
    expect((await get("page=99")).data).toEqual([]);
  });
});
