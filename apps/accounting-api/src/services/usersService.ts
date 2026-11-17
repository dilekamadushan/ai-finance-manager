import type { UserList } from "@spiich/shared";
import { runDatabaseQuery } from "../db/runDatabaseQuery.ts";
import { selectUserIds } from "../repositories/usersRepository.ts";
import type { ListUsersOptions } from "./types.ts";

/** Every user, oldest first, for the services that work for each of them. */
export const listUsers = async ({ dbClient, logger }: ListUsersOptions): Promise<UserList> => {
  const userIds = await runDatabaseQuery({ dbClient, logger, operation: "listUsers" }, (databaseExecutor) =>
    selectUserIds(databaseExecutor)
  );

  return { items: userIds.map((id) => ({ id })) };
};
