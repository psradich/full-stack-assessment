import { afterEach, describe, expect, it, vi } from "vitest";

describe("database setup", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("throws when DATABASE_URL is missing", async () => {
    vi.stubEnv("DATABASE_URL", "");

    await expect(import("./index")).rejects.toThrow("DATABASE_URL is not set");
  });
});
