import { z } from "zod";
import { costLevel } from "../db/schema";

const budget = z.coerce.number().int().min(0).max(1_000_000);

const querySchema = z
  .object({
    search: z.string().max(100).optional(),
    region: z.string().max(100).optional(),
    costLevel: z.enum(costLevel.enumValues).optional(),
    activity: z.string().max(100).optional(),
    minBudget: budget.optional(),
    maxBudget: budget.optional(),
    sort: z
      .enum(["name", "averageDailyBudget", "annualVisitors"])
      .default("name"),
    order: z.enum(["asc", "desc"]).default("asc"),
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(12),
  })
  .refine(
    (q) =>
      q.minBudget === undefined ||
      q.maxBudget === undefined ||
      q.minBudget <= q.maxBudget,
    { path: ["minBudget"], message: "minBudget cannot exceed maxBudget" },
  );

export type DestinationQuery = z.infer<typeof querySchema>;

// Blank values (e.g. "?region=") count as not provided. Unknown keys are ignored.
export function parseDestinationQuery(params: URLSearchParams) {
  const provided = Array.from(params)
    .map(([key, value]) => [key, value.trim()])
    .filter(([, value]) => value !== "");

  return querySchema.safeParse(Object.fromEntries(provided));
}
