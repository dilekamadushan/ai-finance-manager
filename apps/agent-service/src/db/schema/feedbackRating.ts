import { FEEDBACK_RATINGS } from "@spiich/shared";
import { pgEnum } from "drizzle-orm/pg-core";

export const feedbackRating = pgEnum("feedback_rating", FEEDBACK_RATINGS);
