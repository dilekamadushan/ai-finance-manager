import { createBrowserRouter } from "react-router";
import { AppShell } from "@/components/layout/AppShell.tsx";
import { ComingSoonPage } from "@/pages/ComingSoonPage.tsx";
import { AccountsPage } from "@/pages/AccountsPage.tsx";
import { AlertsPage } from "@/pages/AlertsPage.tsx";
import { DashboardPage } from "@/pages/DashboardPage.tsx";
import { NewEntryPage } from "@/pages/NewEntryPage.tsx";
import { ChatPage } from "@/pages/ChatPage.tsx";
import { AccountLedgerPage } from "@/pages/AccountLedgerPage.tsx";
import { BalanceSheetPage } from "@/pages/BalanceSheetPage.tsx";
import { IncomeStatementPage } from "@/pages/IncomeStatementPage.tsx";
import { ReportsPage } from "@/pages/ReportsPage.tsx";
import { TrialBalancePage } from "@/pages/TrialBalancePage.tsx";
import { NotFoundPage } from "@/pages/NotFoundPage.tsx";
import { RouteErrorPage } from "@/pages/RouteErrorPage.tsx";
import { TransactionsPage } from "@/pages/TransactionsPage.tsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "transactions", element: <TransactionsPage /> },
      { path: "entries/new", element: <NewEntryPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "reports/trial-balance", element: <TrialBalancePage /> },
      { path: "reports/income-statement", element: <IncomeStatementPage /> },
      { path: "reports/balance-sheet", element: <BalanceSheetPage /> },
      { path: "reports/ledger", element: <AccountLedgerPage /> },
      { path: "reports/ledger/:accountId", element: <AccountLedgerPage /> },
      { path: "alerts", element: <AlertsPage /> },
      { path: "chat", element: <ChatPage /> },
      { path: "accounts", element: <AccountsPage /> },
      { path: "recurring", element: <ComingSoonPage title="Recurring" /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
