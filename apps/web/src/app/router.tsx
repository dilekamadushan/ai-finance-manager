import { createBrowserRouter } from "react-router";
import { AppShell } from "@/components/layout/AppShell.tsx";
import { ComingSoonPage } from "@/pages/ComingSoonPage.tsx";
import { NewEntryPage } from "@/pages/NewEntryPage.tsx";
import { ChatPage } from "@/pages/ChatPage.tsx";
import { NotFoundPage } from "@/pages/NotFoundPage.tsx";
import { RouteErrorPage } from "@/pages/RouteErrorPage.tsx";
import { TransactionsPage } from "@/pages/TransactionsPage.tsx";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <AppShell />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <ComingSoonPage title="Dashboard" /> },
      { path: "transactions", element: <TransactionsPage /> },
      { path: "entries/new", element: <NewEntryPage /> },
      { path: "reports", element: <ComingSoonPage title="Reports" /> },
      { path: "chat", element: <ChatPage /> },
      { path: "accounts", element: <ComingSoonPage title="Accounts" /> },
      { path: "recurring", element: <ComingSoonPage title="Recurring" /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
