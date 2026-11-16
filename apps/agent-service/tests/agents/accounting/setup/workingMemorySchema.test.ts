import { describe, expect, it } from "vitest";
import { workingMemorySchema } from "../../../../src/agents/accounting/setup/workingMemorySchema.ts";

describe("workingMemorySchema", () => {
  it("accepts nicknames, a counterparty's usual accounts and preferences, also one at a time", () => {
    const profile = {
      accountNicknames: [{ nickname: "the card", account: "2890 Company card" }],
      counterpartyAccounts: [
        { counterparty: "Nordlys AB", usualAccounts: "1510 Accounts receivable / 3041 Consulting" },
      ],
      preferences: ["short answers"],
    };

    expect(workingMemorySchema.safeParse(profile).success).toBe(true);
    expect(workingMemorySchema.safeParse({ preferences: ["Swedish"] }).success).toBe(true);
  });

  it("rejects anything else, like a list of entries or a pending task", () => {
    expect(workingMemorySchema.safeParse({ recentEntries: [{ number: "JE-1012", amount: "12000" }] }).success).toBe(
      false
    );

    expect(workingMemorySchema.safeParse({ pendingTask: "drafted JE-1015" }).success).toBe(false);

    expect(
      workingMemorySchema.safeParse({ counterpartyAccounts: [{ counterparty: "Nordlys AB", lastAmount: "45000" }] })
        .success
    ).toBe(false);
  });
});
