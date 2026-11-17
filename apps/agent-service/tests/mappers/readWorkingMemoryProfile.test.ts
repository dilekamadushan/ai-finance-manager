import { describe, expect, it } from "vitest";
import { readWorkingMemoryProfile } from "../../src/mappers/readWorkingMemoryProfile.ts";

describe("readWorkingMemoryProfile", () => {
  it("starts an empty profile for a user who has none yet", () => {
    expect(readWorkingMemoryProfile(null)).toEqual({});
  });

  it("reads a stored profile", () => {
    const profile = { preferences: ["short answers"] };

    expect(readWorkingMemoryProfile(JSON.stringify(profile))).toEqual(profile);
  });

  it("gives null for a profile it can't read, so a correction never overwrites it", () => {
    expect(readWorkingMemoryProfile("# User profile\n- likes short answers")).toBeNull();
    expect(readWorkingMemoryProfile(JSON.stringify({ balances: { "1930": "5000" } }))).toBeNull();
  });
});
