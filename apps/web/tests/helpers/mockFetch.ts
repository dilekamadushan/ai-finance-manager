import { vi } from "vitest";
import type { MockRoute, RecordedRequest } from "./types.ts";

/**
 * Stubs fetch with fixed answers per method and path (the query string is ignored when matching).
 * Later routes win, so a test can override one answer. Returns every request the app sent.
 */
export const mockFetch = (routes: MockRoute[]) => {
  const requests: RecordedRequest[] = [];

  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string, init: RequestInit = {}) => {
      const method = init.method ?? "GET";
      const path = input.split("?")[0];
      const route = routes.findLast((candidate) => candidate.method === method && candidate.path === path);

      requests.push({
        method,
        url: input,
        headers: new Headers(init.headers),
        body: init.body ? JSON.parse(String(init.body)) : null,
      });

      if (!route) return Response.json({ title: "Not found", status: 404 }, { status: 404 });

      return Response.json(route.body, { status: route.status ?? 200 });
    })
  );

  return requests;
};
