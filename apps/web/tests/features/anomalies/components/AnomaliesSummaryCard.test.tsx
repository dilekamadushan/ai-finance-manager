import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AlertsBell, AnomaliesSummaryCard } from "@/features/anomalies/index.ts";
import { buildAnomaly, buildAnomalyList } from "../../../helpers/buildAnomalies.ts";
import { mockFetch } from "../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../helpers/renderWithProviders.tsx";

const IDLE = { running: false, lastCheckFailed: false };

const buildOpenAlerts = (count: number) =>
  Array.from({ length: count }, (_unused, index) => buildAnomaly({ id: `alert-${index}`, title: `Alert ${index}` }));

describe("Dashboard alerts card", () => {
  it("shows how many are open, the first three, each opening on the Alerts page", async () => {
    mockFetch([
      { method: "GET", path: "/agent/anomalies", body: buildAnomalyList(buildOpenAlerts(4)) },
      { method: "GET", path: "/agent/anomalies/detection-runs/current", body: IDLE },
    ]);

    renderWithProviders(<AnomaliesSummaryCard />);

    const card = await screen.findByRole("region", { name: "Alerts" });

    expect(await within(card).findByText("4 open")).toBeInTheDocument();
    expect(within(card).getByRole("link", { name: /Alert 0/ })).toHaveAttribute("href", "/alerts?selected=alert-0");
    expect(within(card).queryByRole("link", { name: /Alert 3/ })).not.toBeInTheDocument();
    expect(within(card).getByRole("link", { name: "View all alerts →" })).toHaveAttribute("href", "/alerts");
  });

  it("says nothing looks unusual when there are no open alerts", async () => {
    mockFetch([
      { method: "GET", path: "/agent/anomalies", body: buildAnomalyList([]) },
      { method: "GET", path: "/agent/anomalies/detection-runs/current", body: IDLE },
    ]);

    renderWithProviders(<AnomaliesSummaryCard />);

    expect(await screen.findByText("Nothing unusual in your recent records.")).toBeInTheDocument();
  });
});

describe("Alerts bell", () => {
  it("counts open alerts, past nine as 9+, and opens the Alerts page", async () => {
    mockFetch([{ method: "GET", path: "/agent/anomalies", body: buildAnomalyList(buildOpenAlerts(12)) }]);
    renderWithProviders(<AlertsBell />);

    const bell = await screen.findByRole("link", { name: "Alerts, 12 open" });

    expect(bell).toHaveAttribute("href", "/alerts");
    expect(bell).toHaveTextContent("9+");
  });
});
