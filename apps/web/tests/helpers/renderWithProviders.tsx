import { QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { MemoryRouter, useLocation } from "react-router";
import { Toaster } from "sonner";
import { createQueryClient } from "@/app/createQueryClient.ts";
import type { RenderOptions } from "./types.ts";

/** Shows the current URL so tests can check filters that live in the query string. */
const LocationProbe = () => {
  const location = useLocation();

  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
};

/** Renders a screen the way the app does: its own QueryClient (no retries), a router at `route`, and toasts. */
export const renderWithProviders = (ui: ReactElement, { route = "/" }: RenderOptions = {}) => {
  const queryClient = createQueryClient();

  queryClient.setDefaultOptions({ queries: { retry: false }, mutations: { retry: false } });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        {ui}
        <LocationProbe />
      </MemoryRouter>
      <Toaster />
    </QueryClientProvider>
  );
};
