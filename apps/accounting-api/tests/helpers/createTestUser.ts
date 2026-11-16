import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { currenciesTable, usersTable } from "../../src/db/schema/index.ts";
import type { DbClient } from "../../src/db/types.ts";

export const createTestUser = async (dbClient: DbClient) => {
  const [sek] = await dbClient
    .select({ id: currenciesTable.id })
    .from(currenciesTable)
    .where(eq(currenciesTable.code, "SEK"));
  const [user] = await dbClient
    .insert(usersTable)
    .values({ email: `test-${randomUUID()}@tally.local`, name: "Test", baseCurrencyId: sek!.id })
    .returning({ id: usersTable.id });

  return user!.id;
};
