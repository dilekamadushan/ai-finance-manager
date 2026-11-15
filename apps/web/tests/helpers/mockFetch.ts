import { vi } from "vitest";
import type { MockRoute, RecordedRequest } from "./types.ts";

const buildSseResponse = (events: unknown[]) => {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start: (controller) => {
      events.forEach((event) => controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`)));
      controller.close();
    },
  });

  return new Response(body, { headers: { "content-type": "text/event-stream" } });
};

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

      if (route.sseEvents) return buildSseResponse(route.sseEvents);

      return Response.json(route.body, { status: route.status ?? 200 });
    })
  );

  return requests;
};
