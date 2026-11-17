import type { Logger } from "@spiich/logger";

export type RequestLoggerOptions = { ignorePaths: readonly string[] };

export type LoggedRequest = { method: string; url: string };

/** The response as the request logger sees it; Express's `locals` carries a refused request's reason. */
export type LoggedResponse = { statusCode: number; locals?: Record<string, unknown> };

export type ErrorHandlerOptions = { logger: Logger };

export type RateLimitConfig = { windowMs: number; max: number; writeMax: number };

export type RateLimitDependencies = { limits: RateLimitConfig; logger: Logger };

export type RequestTimeLimitOptions = { limitMs: number; logger: Logger };

export type IdempotencyKeyRef = { userId: string; key: string };

export type IdempotencyClaim = IdempotencyKeyRef & { requestHash: string };

export type SavedIdempotentResponse = IdempotencyKeyRef & { responseStatus: number; responseBody: unknown };

export type IdempotencyRecord = {
  requestHash: string;
  status: "in_progress" | "completed";
  responseStatus: number | null;
  responseBody: unknown;
};

/** Claim returns true when this request now owns the key. */
export type IdempotencyStore = {
  claim: (claim: IdempotencyClaim) => Promise<boolean>;
  find: (ref: IdempotencyKeyRef) => Promise<IdempotencyRecord | null>;
  save: (response: SavedIdempotentResponse) => Promise<void>;
  release: (ref: IdempotencyKeyRef) => Promise<void>;
};

export type IdempotencyOptions = { store: IdempotencyStore; logger: Logger };

/** `serviceApiKey` lets agent-service and accounting-mcp act for a user with the shared key instead of a token. */
export type AuthOptions = { defaultToken: string; serviceApiKey: string };

export type ServiceKeyOptions = { serviceApiKey: string };

declare module "express-serve-static-core" {
  interface Request {
    /** Set by the auth middleware, which runs before every route that reads it; /health doesn't use it. */
    userId: string;
  }
}

/** Any event sent over SSE: its type names the event, the rest is its data. */
export type SseEvent = { type: string };

/** What a change stream needs from a change listener (e.g. @spiich/db's ChangeListener). */
export type ChangeSource = {
  subscribe: (userId: string, onChange: () => void) => void;
  unsubscribe: (userId: string, onChange: () => void) => void;
};

export type SseChangeHandlerOptions = { changeSource: ChangeSource; event: SseEvent };
