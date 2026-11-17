import { defineConfig } from "vitest/config";

// Unit: scripted model and in-memory storage, nothing running.
// Integration: real Claude with real accounting-mcp and accounting-api, on agent_test and the seeded accounting_test.
// Eval: the same real stack, scored as a signal of how well the agent does (npm run eval), never part of npm test.
export default defineConfig({
  test: {
    environment: "node",
    projects: [
      { extends: true, test: { name: "unit", include: ["tests/**/*.test.ts"] } },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["tests/integration/**/*.integration.ts"],
          globalSetup: [
            "./tests/helpers/prepareTestDatabase.ts",
            "../accounting-api/tests/helpers/prepareTestDatabase.ts",
          ],
          testTimeout: 120_000,
          hookTimeout: 60_000,
        },
      },
      {
        extends: true,
        test: {
          name: "eval",
          include: ["evals/**/*.eval.ts"],
          // Each file starts its own stack and talks to Claude; a few at a time stays clear of rate limits.
          maxWorkers: 3,
          globalSetup: [
            "./tests/helpers/prepareTestDatabase.ts",
            "../accounting-api/tests/helpers/prepareTestDatabase.ts",
          ],
          testTimeout: 180_000,
          // The anomaly suite runs one whole check before its cases.
          hookTimeout: 300_000,
        },
      },
    ],
  },
});
