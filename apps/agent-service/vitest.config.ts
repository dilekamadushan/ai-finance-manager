import { defineConfig } from "vitest/config";

// Unit: scripted model and in-memory storage, nothing running.
// Integration: real Claude with real accounting-mcp and accounting-api, on agent_test and the seeded accounting_test.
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
    ],
  },
});
