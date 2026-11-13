import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Client } from "pg";
import { TEST_DATABASE_URL } from "./constants.ts";

const API_FOLDER = fileURLToPath(new URL("../..", import.meta.url));

/** Every run starts from a freshly migrated test database (seed included), the same as CI. */
export default async function prepareTestDatabase() {
  const client = new Client({ connectionString: TEST_DATABASE_URL });

  await client.connect();
  await client.query("DROP SCHEMA IF EXISTS ledger CASCADE; DROP SCHEMA IF EXISTS drizzle CASCADE;");
  await client.end();

  execFileSync("npx", ["drizzle-kit", "migrate", "--config", "db.config.ts"], {
    cwd: API_FOLDER,
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "pipe",
  });
}
