import type { AgentResult, ReportResultKind } from "@spiich/shared";

/** A report tool returns the report as structured content; anything without a currency isn't a report. */
export const readReportResult = (kind: ReportResultKind, result: unknown): AgentResult | null => {
  const toolData = (result as { structuredContent?: unknown } | null)?.structuredContent ?? result;
  const reportCandidate = toolData as { currency?: unknown } | null;

  if (!reportCandidate || typeof reportCandidate.currency !== "string") return null;

  return { kind, report: reportCandidate } as AgentResult;
};
