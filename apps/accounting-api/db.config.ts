import { defineConfig } from "drizzle-kit";

// Generates SQL from the TypeScript schema; triggers and seed data are hand-written custom migrations.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./src/db/migrations",
  schemaFilter: ["ledger"],
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "postgres://postgres:postgres@localhost:5433/accounting",
  },
});
