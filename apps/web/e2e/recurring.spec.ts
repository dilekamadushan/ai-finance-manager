import { expect, test } from "@playwright/test";
import { buildDescription } from "./helpers.ts";

test("shows the demo cloud hosting's first draft, marked recurring", async ({ page }) => {
  await page.goto("/transactions?status=draft");
  await page.getByLabel("Search transactions").fill("Cloud hosting");

  await expect(page.getByRole("row", { name: /Cloud hosting/ }).first()).toContainText("Recurring");
});

test("adds a recurring transaction starting today, posts its draft, and pauses it", async ({ page }) => {
  const description = buildDescription("recurring supplies");

  await page.goto("/recurring");
  await page.getByRole("link", { name: "Add recurring transaction" }).click();
  await page.getByLabel(/^Description/).fill(description);
  await page.getByLabel(/^Repeats/).selectOption("weekly");
  await page.getByLabel("Account, line 1").selectOption({ label: "5410 · Office supplies" });
  await page.getByLabel("Debit, line 1").fill("250");
  await page.getByLabel("Account, line 2").selectOption({ label: "1930 · Business account" });
  await page.getByLabel("Credit, line 2").fill("250");
  await page.getByRole("button", { name: "Add recurring transaction" }).click();

  await expect(page.getByText("Recurring transaction added")).toBeVisible();

  await page.goto("/transactions?status=draft");
  await page.getByLabel("Search transactions").fill(description);

  const draftRow = page.getByRole("row", { name: new RegExp(description) });

  await expect(draftRow).toContainText("Recurring");

  await page.getByRole("button", { name: new RegExp(description) }).click();

  const panel = page.getByRole("complementary", { name: "Entry details" });

  await expect(panel.getByRole("link", { name: /Saved by a recurring transaction/ })).toBeVisible();

  await panel.getByRole("button", { name: "Post entry" }).click();

  await expect(page.getByText(/^Posted JE-\d+$/)).toBeVisible();

  await page.goto("/recurring");

  const recurringRow = page.getByRole("row", { name: new RegExp(description) });

  await recurringRow.getByRole("button", { name: "Pause" }).click();

  await expect(recurringRow).toContainText("Paused");
});
