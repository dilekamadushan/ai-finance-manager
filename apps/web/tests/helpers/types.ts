/** `sseEvents` answers with a server-sent event stream (one chunk per event) instead of a JSON body. */
export type MockRoute = {
  method: string;
  path: string;
  status?: number;
  body?: unknown;
  sseEvents?: unknown[];
};

export type RecordedRequest = { method: string; url: string; headers: Headers; body: unknown };

export type RenderOptions = { route?: string };
