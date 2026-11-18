import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AnomaliesView } from "@/features/anomalies/index.ts";
import { buildAnomaly, buildAnomalyList } from "../../../helpers/buildAnomalies.ts";
import { mockFetch } from "../../../helpers/mockFetch.ts";
import { renderWithProviders } from "../../../helpers/renderWithProviders.tsx";

const ANOMALIES_PATH = "/agent/anomalies";
const DETECTION_RUNS_PATH = "/agent/anomalies/detection-runs";
const IDLE = { running: false, lastCheckFailed: false };

describe("Alerts page", () => {
  it("opens an alert to show why, the entries involved, and a warning when figures couldn't be checked", async () => {
    const user = userEvent.setup();
    const unchecked = buildAnomaly({
      id: "7b2f0c2b-4d5e-4f60-8a7b-9c0d1e2f3a4b",
      type: "unusual_amount",
      severity: "low",
      title: "Software bill far above usual",
      figuresChecked: false,
      relatedEntry: null,
    });

    mockFetch([
      { method: "GET", path: ANOMALIES_PATH, body: buildAnomalyList([buildAnomaly(), unchecked]) },
      { method: "GET", path: `${DETECTION_RUNS_PATH}/current`, body: IDLE },
    ]);

    renderWithProviders(<AnomaliesView />, { route: "/alerts" });

    const alertsList = await screen.findByRole("list", { name: "Alerts list" });

    await user.click(within(alertsList).getByRole("button", { name: /Groceries recorded twice/ }));

    const entriesInvolved = screen.getByRole("table", { name: "Entries involved" });

    expect(screen.getByText("The same purchase of 412.50 was entered twice on Nov 12.")).toBeInTheDocument();

    expect(within(entriesInvolved).getByRole("link", { name: "JE-1225" })).toHaveAttribute(
      "href",
      "/transactions?selected=entry-1225"
    );

    expect(within(entriesInvolved).getByRole("link", { name: "JE-1224" })).toBeInTheDocument();

    await user.click(within(alertsList).getByRole("button", { name: /Software bill far above usual/ }));

    expect(screen.getByText(/couldn't be checked against your records/)).toBeInTheDocument();
  });

  it("dismisses an alert with the user's note", async () => {
    const user = userEvent.setup();
    const requests = mockFetch([
      { method: "GET", path: ANOMALIES_PATH, body: buildAnomalyList() },
      { method: "GET", path: `${DETECTION_RUNS_PATH}/current`, body: IDLE },
      {
        method: "POST",
        path: `${ANOMALIES_PATH}/${buildAnomaly().id}/dismiss`,
        body: { id: buildAnomaly().id, status: "dismissed" },
      },
    ]);

    renderWithProviders(<AnomaliesView />, { route: `/alerts?selected=${buildAnomaly().id}` });

    await user.click(await screen.findByRole("button", { name: "Not an anomaly" }));
    await user.type(screen.getByLabelText(/Why is it fine/), "Two shops that day");
    await user.click(screen.getByRole("button", { name: "Not an anomaly" }));

    expect(requests.find((request) => request.method === "POST")?.body).toEqual({ note: "Two shops that day" });
  });

  it("starts a check with Check now, and says when the last check didn't finish", async () => {
    const user = userEvent.setup();
    const requests = mockFetch([
      { method: "GET", path: ANOMALIES_PATH, body: buildAnomalyList([]) },
      { method: "GET", path: `${DETECTION_RUNS_PATH}/current`, body: { running: false, lastCheckFailed: true } },
      { method: "POST", path: DETECTION_RUNS_PATH, body: { status: "started" } },
    ]);

    renderWithProviders(<AnomaliesView />, { route: "/alerts" });

    expect(await screen.findByText("The last check didn't finish. Try Check now again.")).toBeInTheDocument();
    expect(screen.getByText("No alerts here.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Check now" }));

    expect(requests.some((request) => request.method === "POST" && request.url === DETECTION_RUNS_PATH)).toBe(true);
  });

  it("shows a spinner and says it's checking while a check runs, from a post or the nightly schedule", async () => {
    mockFetch([
      { method: "GET", path: ANOMALIES_PATH, body: buildAnomalyList() },
      { method: "GET", path: `${DETECTION_RUNS_PATH}/current`, body: { running: true, lastCheckFailed: false } },
    ]);

    renderWithProviders(<AnomaliesView />, { route: "/alerts" });

    expect(await screen.findByRole("button", { name: "Checking…" })).toBeDisabled();
    expect(screen.getByText(/Checking the last 30 days\. New alerts appear here when it's done\./)).toBeInTheDocument();
    expect(screen.queryByText(/about a minute/)).not.toBeInTheDocument();
  });
});
