export type MockRoute = {
  method: string;
  path: string;
  status?: number;
  body: unknown;
};

export type RecordedRequest = { method: string; url: string; headers: Headers; body: unknown };

export type RenderOptions = { route?: string };
