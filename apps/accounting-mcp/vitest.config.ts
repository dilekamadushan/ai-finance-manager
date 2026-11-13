import { defineConfig } from "vitest/config";

// Unit and integration tests need nothing running; e2e talks to the Docker stack through the gateway.
export default defineConfig({
  test: {
    environment: "node",
    projects: [
      { extends: true, test: { name: "unit", include: ["tests/**/*.test.ts"] } },
      { extends: true, test: { name: "integration", include: ["tests/integration/**/*.integration.ts"] } },
      { extends: true, test: { name: "e2e", include: ["e2e/**/*.e2e.ts"], testTimeout: 15_000 } },
    ],
  },
});
