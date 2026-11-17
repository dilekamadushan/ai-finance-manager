import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { usePostEntryMutation } from "@/api/entries/index.ts";
import { createQueryClient } from "@/app/createQueryClient.ts";
import { buildEntry } from "../../helpers/buildEntry.ts";
import { createQueryWrapper } from "../../helpers/createQueryWrapper.tsx";
import { mockFetch } from "../../helpers/mockFetch.ts";

describe("posting an entry", () => {
  it("marks the entry lists, account balances, the reports and the dashboard stale, and leaves the rest", async () => {
    const queryClient = createQueryClient();

    mockFetch([{ method: "POST", path: "/api/entries/entry-1/post", body: buildEntry() }]);
    queryClient.setQueryData(["entries", "list"], { items: [] });
    queryClient.setQueryData(["reports", "trial-balance", null], {});
    queryClient.setQueryData(["dashboard", "summary"], {});
    queryClient.setQueryData(["accounts", "list"], []);
    queryClient.setQueryData(["conversations", "list"], []);

    const { result } = renderHook(() => usePostEntryMutation(), { wrapper: createQueryWrapper(queryClient) });

    await act(() => result.current.mutateAsync({ entryId: "entry-1", idempotencyKey: "key-1" }));

    expect(queryClient.getQueryState(["entries", "list"])?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(["reports", "trial-balance", null])?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(["dashboard", "summary"])?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(["accounts", "list"])?.isInvalidated).toBe(true);
    expect(queryClient.getQueryState(["conversations", "list"])?.isInvalidated).toBe(false);
  });
});
