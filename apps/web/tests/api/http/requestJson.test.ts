import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/api/http/ApiError.ts";
import { requestJson } from "@/api/http/requestJson.ts";

const mockFetchResponse = (response: Response | Error) =>
  vi.stubGlobal(
    "fetch",
    vi.fn(() => (response instanceof Error ? Promise.reject(response) : Promise.resolve(response)))
  );

const getThrownError = async (promise: Promise<unknown>) => {
  try {
    await promise;
  } catch (error) {
    return error;
  }
};

afterEach(() => vi.unstubAllGlobals());

describe("requestJson", () => {
  it("returns the JSON body of a successful response", async () => {
    mockFetchResponse(Response.json({ id: "1" }));

    await expect(requestJson("/api/entries/1")).resolves.toEqual({ id: "1" });
  });

  it("turns problem details into an ApiError with field errors and correlation id", async () => {
    mockFetchResponse(
      Response.json(
        {
          title: "Invalid request",
          status: 400,
          detail: "Invalid request",
          errors: [{ field: "description", message: "Add a description" }],
          correlationId: "abc-123",
        },
        { status: 400 }
      )
    );

    const error = await getThrownError(requestJson("/api/entries"));

    expect(error).toBeInstanceOf(ApiError);

    expect(error).toMatchObject({
      status: 400,
      message: "Add a description",
      correlationId: "abc-123",
      fieldErrors: [{ field: "description", message: "Add a description" }],
    });
  });

  it("keeps the real status when the error body isn't JSON", async () => {
    mockFetchResponse(new Response("<html>Bad gateway</html>", { status: 502, statusText: "Bad Gateway" }));

    await expect(requestJson("/api/entries")).rejects.toMatchObject({ status: 502, message: "Bad Gateway" });
  });

  it("reports an unreachable server as status 0", async () => {
    mockFetchResponse(new TypeError("Failed to fetch"));

    await expect(requestJson("/api/entries")).rejects.toMatchObject({ status: 0, message: expect.any(String) });
  });
});
