export type ReportPeriod = { from?: string; to?: string };

export type AccountLedgerParams = ReportPeriod & { accountId: string; page: number; pageSize: number };
