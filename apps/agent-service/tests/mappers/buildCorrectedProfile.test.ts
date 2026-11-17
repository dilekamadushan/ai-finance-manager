import { describe, expect, it } from "vitest";
import { buildCorrectedProfile } from "../../src/mappers/buildCorrectedProfile.ts";

const CLEANING_CORRECTION = {
  counterparty: "Städbolaget AB",
  usualAccounts: "Dr 6550 Contractors / Cr 1930 Business account",
};

describe("buildCorrectedProfile", () => {
  it("adds the counterparty's accounts to an empty profile", () => {
    expect(JSON.parse(buildCorrectedProfile({}, CLEANING_CORRECTION))).toEqual({
      counterpartyAccounts: [CLEANING_CORRECTION],
    });
  });

  it("replaces what was saved for the same counterparty, whatever its letter case, instead of adding a second", () => {
    const profile = {
      counterpartyAccounts: [{ counterparty: "STÄDBOLAGET AB", usualAccounts: "Dr 5410 Office supplies / Cr 1930" }],
    };

    expect(JSON.parse(buildCorrectedProfile(profile, CLEANING_CORRECTION)).counterpartyAccounts).toEqual([
      CLEANING_CORRECTION,
    ]);
  });

  it("keeps every other counterparty, nickname and preference the user had", () => {
    const profile = {
      accountNicknames: [{ nickname: "the card", account: "2890 Company card" }],
      counterpartyAccounts: [{ counterparty: "Nordlys AB", usualAccounts: "Dr 1510 / Cr 3041" }],
      preferences: ["short answers"],
    };

    expect(JSON.parse(buildCorrectedProfile(profile, CLEANING_CORRECTION))).toEqual({
      accountNicknames: profile.accountNicknames,
      counterpartyAccounts: [...profile.counterpartyAccounts, CLEANING_CORRECTION],
      preferences: profile.preferences,
    });
  });
});
