import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

export function createDatabase(
  url: string,
  options?: postgres.Options<Record<string, never>>,
) {
  const client = postgres(url, options);
  const db = drizzle(client);

  // Drizzle 0.32 already turns JSON values into text. Without this, postgres.js
  // encodes them a second time and jsonb columns end up holding a string.
  for (const oid of ["114", "3802"]) {
    client.options.serializers[oid as unknown as number] = (value) => value;
  }

  return { db, client };
}
