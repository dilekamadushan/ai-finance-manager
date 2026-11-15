import { registerGetTrialBalanceTool } from "./registerGetTrialBalanceTool.ts";
import { registerGetIncomeStatementTool } from "./registerGetIncomeStatementTool.ts";
import { registerGetBalanceSheetTool } from "./registerGetBalanceSheetTool.ts";
import { registerGetAccountLedgerTool } from "./registerGetAccountLedgerTool.ts";

/** Reports computed by accounting-api: trial balance, income statement, balance sheet, account ledger. */
export const REPORT_TOOLS = [
  registerGetTrialBalanceTool,
  registerGetIncomeStatementTool,
  registerGetBalanceSheetTool,
  registerGetAccountLedgerTool,
];
