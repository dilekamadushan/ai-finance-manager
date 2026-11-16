export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ?? "postgres://postgres:postgres@localhost:5433/accounting_test";

export const TEST_RATE_LIMIT = { windowMs: 60_000, max: 1000, writeMax: 1000 };

/** Tests that don't check live updates get a change source that never fires. */
export const SILENT_CHANGE_SOURCE = { subscribe: () => undefined, unsubscribe: () => undefined };
