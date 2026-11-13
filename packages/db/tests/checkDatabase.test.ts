import { describe, expect, it } from "vitest";
import { checkDatabase } from "../src/checkDatabase.ts";
import type { DatabasePool } from "../src/types.ts";

const createHangingPool = () => ({ query: () => new Promise(() => {}) }) as unknown as DatabasePool;

describe("checkDatabase", () => {
  it("gives up after the timeout instead of hanging, and says why", async () => {
    const startedAt = Date.now();
    const result = await checkDatabase(createHangingPool(), 50);

    expect(Date.now() - startedAt).toBeLessThan(500);
    expect(result.up).toBe(false);
    expect(String(!result.up && result.error)).toContain("timed out after 50 ms");
  });

  it("returns the database error rather than throwing it", async () => {
    const failing = {
      query: () => Promise.reject(new Error("password authentication failed")),
    } as unknown as DatabasePool;
    const result = await checkDatabase(failing);

    expect(result).toEqual({ up: false, error: new Error("password authentication failed") });
  });
});
