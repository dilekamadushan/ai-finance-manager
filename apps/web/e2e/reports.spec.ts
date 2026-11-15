import { expect, test } from "@playwright/test";
import { buildDescription, postRentEntry } from "./helpers.ts";

const DAY_MS = 86_400_000;
const ISO_DATE_LENGTH = 10;

// A day back, so the ledger's filter still includes today's entry whatever time zone the browser is in.
const buildYesterday = () => new Date(Date.now() - DAY_MS).toISOString().slice(0, ISO_DATE_LENGTH);

test("drills down from the overview to an account's ledger and back, balanced after posting", async ({ page }) => {
  const description = buildDescription("report");
  const entryNumber = await postRentEntry(page, description);

  await page.goto("/reports");

  const trialBalanceTile = page.getByRole("region", { name: "Trial balance" });

  await expect(trialBalanceTile.getByText("Balanced")).toBeVisible();

  // The whole tile opens its report: click the tile, not its link.
  await trialBalanceTile.click();

  await page
    .getByRole("table", { name: "Trial balance" })
    .getByRole("link", { name: /5010 Office rent/ })
    .click();

  await page.getByLabel("From").fill(buildYesterday());

  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });

  await expect(breadcrumb).toContainText("Trial balance");

  await expect(
    page.getByRole("table", { name: "Ledger for 5010 Office rent" }).getByRole("row", { name: new RegExp(description) })
  ).toContainText(entryNumber);

  await breadcrumb.getByRole("link", { name: "Reports" }).click();
  await page.getByRole("region", { name: "Income statement" }).click();

  await expect(
    page.getByRole("table", { name: "Income statement" }).getByRole("row", { name: /Net income/ })
  ).toBeVisible();

  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Reports" }).click();
  await page.getByRole("link", { name: "Open balance sheet" }).click();

  await expect(page.getByRole("region", { name: "Assets = liabilities + equity" })).toBeVisible();
});

test("never runs a period backwards, from a typed link or from picking dates", async ({ page }) => {
  await page.goto("/reports/income-statement?from=2026-11-12&to=2026-10-31");

  await expect(page.getByRole("table", { name: "Income statement" })).toBeVisible();
  await expect(page.getByLabel("To")).toHaveValue("2026-11-12");

  await page.getByLabel("From").fill("2026-12-01");

  await expect(page).toHaveURL(/from=2026-12-01&to=2026-12-01/);
  await expect(page.getByRole("table", { name: "Income statement" })).toBeVisible();
});
