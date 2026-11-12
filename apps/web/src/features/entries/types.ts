import type { z } from "zod";
import type { entryFormSchema } from "./entryFormSchema.ts";

export type EntryFormValues = z.infer<typeof entryFormSchema>;

export type EntryLineValues = EntryFormValues["lines"][number];

export type AiMessage = { role: "user" | "assistant"; text: string; options: string[] };

export type EntryMode = "ai" | "manual";
