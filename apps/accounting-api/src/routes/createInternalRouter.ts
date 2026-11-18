import { Router } from "express";
import { listUsers } from "../services/usersService.ts";
import type { InternalDependencies } from "./types.ts";

/** Called by Tally's other services with the accounting API key, for no particular user. */
export const createInternalRouter = ({ dbClient, logger }: InternalDependencies) => {
  const router = Router();
  const usersLogger = logger.child({ feature: "users" });

  router.get("/users", async (_request, response) => {
    const users = await listUsers({ dbClient, logger: usersLogger });

    response.json(users);
  });

  return router;
};
