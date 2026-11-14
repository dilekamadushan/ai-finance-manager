import { Client } from "pg";
import { TEST_DATABASE_URL } from "./constants.ts";

/** Every run starts with an empty agent_test; Mastra creates its tables again on first use. */
export default async function prepareTestDatabase() {
  const client = new Client({ connectionString: TEST_DATABASE_URL });

  await client.connect();
  await client.query("DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;");
  await client.end();
}
