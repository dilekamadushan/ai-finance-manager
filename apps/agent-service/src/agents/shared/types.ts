import type { createMcpToolLoader } from "./tools/createMcpToolLoader.ts";

export type McpToolLoader = ReturnType<typeof createMcpToolLoader>;

/** What a stream chunk looks like to us: its type and payload; everything else is ignored. */
export type ChunkLike = { type: string; payload?: Record<string, unknown> };
