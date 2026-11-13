import { defineConfig } from "vitest/config";

// Unit tests need nothing; integration tests run against a freshly migrated test database.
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
          globalSetup: ["./tests/helpers/prepareTestDatabase.ts"],
          testTimeout: 15_000,
        },
      },
    ],
  },
});
