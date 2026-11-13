import type { JournalLine } from "@spiich/shared";

export type LineInput = Pick<JournalLine, "accountId" | "side" | "amount"> & { memo?: string | null };
