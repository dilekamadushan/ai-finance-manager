import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { currenciesTable, usersTable } from "../../src/db/schema/index.ts";
import type { Database } from "../../src/db/types.ts";

export const createTestUser = async (database: Database) => {
  const [sek] = await database
    .select({ id: currenciesTable.id })
    .from(currenciesTable)
    .where(eq(currenciesTable.code, "SEK"));
  const [user] = await database
    .insert(usersTable)
    .values({ email: `test-${randomUUID()}@tally.local`, name: "Test", baseCurrencyId: sek!.id })
    .returning({ id: usersTable.id });

  return user!.id;
};
