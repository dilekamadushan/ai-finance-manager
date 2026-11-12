import type { JournalLine } from "@spiich/shared";

export type EntryDraft = {
  date: string;
  description: string;
  lines: JournalLine[];
};

export type AgentEntryReply =
  | { type: "question"; text: string; options: string[] }
  | { type: "draft"; text: string; reasoning: string; draft: EntryDraft };
