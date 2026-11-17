import type { Memory } from "@mastra/memory";
import type { AnomalyEntry, AnomalySeverity, AnomalyType } from "@spiich/shared";
import type { z } from "zod";
import type { workingMemorySchema } from "../agents/accounting/setup/workingMemorySchema.ts";

/** A tool call that failed and why; the model sees the same reason and carries on. */
export type ToolFailure = { toolName: string; reason: string };

/** What Mastra returns, instead of running the tool, when the model's input doesn't match the tool's schema. */
export type RejectedToolInput = { error: true; message: string };

export type StoredThread = NonNullable<Awaited<ReturnType<Memory["getThreadById"]>>>;

export type StoredMessage = Awaited<ReturnType<Memory["recall"]>>["messages"][number];

export type StoredMessagePart = StoredMessage["content"]["parts"][number];

export type StoredToolInvocation = Extract<StoredMessagePart, { type: "tool-invocation" }>["toolInvocation"];

/** An alert the judge confirmed, with the entries as the records showed them; `relatedEntry` is a duplicate's other copy. */
export type ConfirmedAnomaly = {
  type: AnomalyType;
  severity: AnomalySeverity;
  title: string;
  reason: string;
  figuresChecked: boolean;
  entry: AnomalyEntry;
  relatedEntry: AnomalyEntry | null;
};

/** The user's profile as the chat agent keeps it (working memory). */
export type WorkingMemoryProfile = z.output<typeof workingMemorySchema>;

/** Where the user records a counterparty, e.g. "Nordlys AB" → "Dr 1510 Accounts receivable / Cr 3041 Consulting". */
export type CounterpartyAccounts = { counterparty: string; usualAccounts: string };
