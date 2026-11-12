import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "react-router";
import { Toaster } from "sonner";
import "@/styles/index.css";
import { queryClient } from "./queryClient.ts";
import { router } from "./router.tsx";
import { startMocking } from "./startMocking.ts";

const renderApp = () =>
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
        <Toaster position="bottom-right" richColors closeButton />
      </QueryClientProvider>
    </StrictMode>
  );

void startMocking().then(renderApp);
