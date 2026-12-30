import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { destinations } from "../schema";
import { destinationData } from "./destinations";

// Safe to run repeatedly: existing rows (matched on name and country) are
// updated to the seed values, and no other rows are touched.
async function seed() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");

  const client = postgres(process.env.DATABASE_URL, { max: 1 });

  try {
    const rows = await drizzle(client)
      .insert(destinations)
      .values(destinationData)
      .onConflictDoUpdate({
        target: [destinations.name, destinations.country],
        set: {
          region: sql`excluded.region`,
          costLevel: sql`excluded.cost_level`,
          activities: sql`excluded.activities`,
          averageDailyBudget: sql`excluded.average_daily_budget`,
          annualVisitors: sql`excluded.annual_visitors`,
        },
      })
      .returning({ id: destinations.id });

    console.log(`Seeded ${rows.length} destinations.`);
  } finally {
    await client.end();
  }
}

seed().catch((error) => {
  console.error("Failed to seed the database.", error);
  process.exit(1);
});
