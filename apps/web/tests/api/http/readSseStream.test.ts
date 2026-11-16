import { describe, expect, it } from "vitest";
import { readSseStream } from "@/api/http/readSseStream.ts";

const buildStreamResponse = (chunks: string[]) => {
  const encoder = new TextEncoder();
  const body = new ReadableStream({
    start: (controller) => {
      chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
      controller.close();
    },
  });

  return new Response(body);
};

describe("readSseStream", () => {
  it("hands over each event in order, even one split across chunks, and skips keep-alive lines", async () => {
    const events: unknown[] = [];
    const response = buildStreamResponse([
      'event: ledger.changed\ndata: {"type":"ledger.changed"}\n\n: keep-alive\n\nevent: anomalies.ch',
      'anged\ndata: {"type":"anomalies.changed"}\n\n',
    ]);

    await readSseStream(response, (event) => events.push(event));

    expect(events).toEqual([{ type: "ledger.changed" }, { type: "anomalies.changed" }]);
  });
});
