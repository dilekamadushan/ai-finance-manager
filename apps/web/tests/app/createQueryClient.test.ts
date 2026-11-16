import { describe, expect, it } from "vitest";
import { createQueryClient } from "@/app/createQueryClient.ts";

const queryClient = createQueryClient();

const runMutation = (meta?: { invalidates: readonly (readonly unknown[])[] }) =>
  queryClient
    .getMutationCache()
    .build(queryClient, { mutationFn: async () => "saved", meta })
    .execute(undefined);

describe("createQueryClient", () => {
  it("marks the queries a mutation lists in meta.invalidates as stale", async () => {
    queryClient.setQueryData(["entries", "list", { page: 1 }], { items: [] });
    queryClient.setQueryData(["accounts", "list"], []);

    await runMutation({ invalidates: [["entries"]] });

    expect(queryClient.getQueryState(["entries", "list", { page: 1 }])?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(["accounts", "list"])?.isInvalidated).toBe(false);
  });

  it("leaves the cache alone for a mutation without meta", async () => {
    queryClient.setQueryData(["accounts", "list"], []);

    await runMutation();

    expect(queryClient.getQueryState(["accounts", "list"])?.isInvalidated).toBe(false);
  });
});
