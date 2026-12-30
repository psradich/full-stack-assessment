import { sql } from "drizzle-orm";
import {
  pgEnum,
  pgTable,
  integer,
  text,
  jsonb,
  serial,
  timestamp,
  bigint,
  unique,
} from "drizzle-orm/pg-core";

const costLevel = pgEnum("cost_level", [
  "Budget",
  "Moderate",
  "Premium",
  "Luxury",
]);

const destinations = pgTable(
  "destinations",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    country: text("country").notNull(),
    region: text("region").notNull(),
    costLevel: costLevel("cost_level").notNull(),
    activities: jsonb("activities").$type<string[]>().default([]).notNull(),
    averageDailyBudget: integer("average_daily_budget").notNull(),
    annualVisitors: bigint("annual_visitors", { mode: "number" }).notNull(),
    createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => ({
    uniqueNameCountry: unique().on(table.name, table.country),
  }),
);

export { costLevel, destinations };
