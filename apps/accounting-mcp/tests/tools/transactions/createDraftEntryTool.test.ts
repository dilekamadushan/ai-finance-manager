import { afterEach, describe, expect, it, vi } from "vitest";
import { AccountingApiError } from "../../../src/clients/AccountingApiError.ts";
import { connectTestClient } from "../../helpers/connectTestClient.ts";
import { RENT_DRAFT } from "../../helpers/constants.ts";
import { createFakeApiClient } from "../../helpers/createFakeApiClient.ts";
import { readToolText } from "../../helpers/readToolText.ts";
import type { TestClient } from "../../helpers/types.ts";

let connection: TestClient;

afterEach(async () => {
  await connection.close();
});

describe("create_draft_entry", () => {
  it("saves a draft with a fresh Idempotency-Key and says it is not posted", async () => {
    const apiClient = createFakeApiClient();

    connection = await connectTestClient(apiClient);

    const result = await connection.client.callTool({ name: "create_draft_entry", arguments: RENT_DRAFT });

    expect(apiClient.createDraftEntry).toHaveBeenCalledWith(
      expect.objectContaining({ description: "Office rent, December", lines: RENT_DRAFT.lines }),
      expect.stringMatching(/^[0-9a-f-]{36}$/)
    );

    expect(readToolText(result)).toMatch(/^Saved draft JE-1018 \(12000\.0000 SEK\)\. It is NOT posted/);
  });

  it("validates the entry with the shared schema before calling accounting-api", async () => {
    const apiClient = createFakeApiClient();

    connection = await connectTestClient(apiClient);

    const result = await connection.client.callTool({
      name: "create_draft_entry",
      arguments: { ...RENT_DRAFT, lines: [RENT_DRAFT.lines[0]] },
    });

    expect(result.isError).toBe(true);
    expect(readToolText(result)).toContain("An entry needs at least two lines");
    expect(apiClient.createDraftEntry).not.toHaveBeenCalled();
  });

  it("returns accounting-api's field errors so the model can fix the entry", async () => {
    const refused = new AccountingApiError({
      status: 422,
      message: "Account not found",
      fieldErrors: [{ field: "lines.1.accountId", message: "Choose one of your accounts" }],
    });

    connection = await connectTestClient(
      createFakeApiClient({ createDraftEntry: vi.fn(async () => Promise.reject(refused)) })
    );

    const result = await connection.client.callTool({ name: "create_draft_entry", arguments: RENT_DRAFT });

    expect(result.isError).toBe(true);
    expect(readToolText(result)).toBe("Account not found\n- lines.1.accountId: Choose one of your accounts");
  });
});
