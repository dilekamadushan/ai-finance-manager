import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { Client } from "pg";
import { TEST_DATABASE_URL } from "./constants.ts";

const AGENT_SERVICE_FOLDER = fileURLToPath(new URL("../..", import.meta.url));

/** Every run starts with an empty agent_test with agent-service's own tables migrated; Mastra adds its tables itself. */
export default async function prepareTestDatabase() {
  const client = new Client({ connectionString: TEST_DATABASE_URL });

  await client.connect();

  await client.query(
    "DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS drizzle CASCADE;"
  );

  await client.end();

  execFileSync("npx", ["drizzle-kit", "migrate", "--config", "db.config.ts"], {
    cwd: AGENT_SERVICE_FOLDER,
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: "pipe",
  });
}
