import { VERIFICATION_STATUSES } from "@spiich/shared";
import { pgEnum } from "drizzle-orm/pg-core";

export const verificationStatus = pgEnum("verification_status", VERIFICATION_STATUSES);
