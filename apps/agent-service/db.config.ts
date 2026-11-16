import { defineConfig } from "drizzle-kit";

// agent-service's own tables in the agent database; Mastra creates and owns its memory tables there itself.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgres://agent_service:agent_service@localhost:5433/agent",
  },
});
