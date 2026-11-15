import { describe, expect, it } from "vitest";
import { parseSseEvents } from "@/api/agent/parseSseEvents.ts";

describe("parseSseEvents", () => {
  it("reads complete events and keeps a half-received one for the next chunk", () => {
    const buffer =
      'event: text\ndata: {"type":"text","delta":"Draf"}\n\n' +
      'event: text\ndata: {"type":"text","delta":"ted"}\n\n' +
      'event: done\ndata: {"type":"do';

    const { events, incompleteBlock } = parseSseEvents(buffer);

    expect(events).toEqual([
      { type: "text", delta: "Draf" },
      { type: "text", delta: "ted" },
    ]);

    expect(parseSseEvents(`${incompleteBlock}ne","end":"answered"}\n\n`).events).toEqual([
      { type: "done", end: "answered" },
    ]);
  });
});
