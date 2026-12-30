import {
  SQL,
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  lte,
  or,
  sql,
} from "drizzle-orm";
import db from ".";
import type { DestinationQuery } from "../lib/destinationQuery";
import { costLevel, destinations } from "./schema";

// Treat %, _ and \ in user input as ordinary characters in LIKE patterns.
const escapeLike = (value: string) => value.replace(/[\\%_]/g, "\\$&");

function buildFilters(query: DestinationQuery): SQL | undefined {
  const { search, region, costLevel, activity, minBudget, maxBudget } = query;
  const pattern = search && `%${escapeLike(search)}%`;

  return and(
    pattern
      ? or(
          ilike(destinations.name, pattern),
          ilike(destinations.country, pattern),
        )
      : undefined,
    region ? eq(destinations.region, region) : undefined,
    costLevel ? eq(destinations.costLevel, costLevel) : undefined,
    // jsonb "?" is true when the array contains the string.
    activity ? sql`${destinations.activities} ? ${activity}` : undefined,
    minBudget !== undefined
      ? gte(destinations.averageDailyBudget, minBudget)
      : undefined,
    maxBudget !== undefined
      ? lte(destinations.averageDailyBudget, maxBudget)
      : undefined,
  );
}

export async function findDestinations(query: DestinationQuery) {
  const where = buildFilters(query);
  const direction = query.order === "asc" ? asc : desc;

  const [rows, [{ total }]] = await Promise.all([
    db
      .select({
        id: destinations.id,
        name: destinations.name,
        country: destinations.country,
        region: destinations.region,
        costLevel: destinations.costLevel,
        activities: destinations.activities,
        averageDailyBudget: destinations.averageDailyBudget,
        annualVisitors: destinations.annualVisitors,
      })
      .from(destinations)
      .where(where)
      // The id tiebreaker keeps page boundaries stable.
      .orderBy(direction(destinations[query.sort]), asc(destinations.id))
      .limit(query.pageSize)
      .offset((query.page - 1) * query.pageSize),
    db.select({ total: count() }).from(destinations).where(where),
  ]);

  return { rows, total };
}

export async function findFilterOptions() {
  const [regions, activities] = await Promise.all([
    db
      .selectDistinct({ value: destinations.region })
      .from(destinations)
      .orderBy(asc(destinations.region)),
    db
      .selectDistinct({
        value: sql<string>`jsonb_array_elements_text(${destinations.activities})`,
      })
      .from(destinations)
      .orderBy(sql`1`),
  ]);

  return {
    regions: regions.map((row) => row.value),
    activities: activities.map((row) => row.value),
    costLevels: costLevel.enumValues,
  };
}
