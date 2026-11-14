import { defineConfig } from "vitest/config";

// Unit tests need nothing; integration tests start the real accounting-api against accounting_test.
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
          globalSetup: ["../accounting-api/tests/helpers/prepareTestDatabase.ts"],
          testTimeout: 15_000,
        },
      },
    ],
  },
});
