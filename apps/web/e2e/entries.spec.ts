import { expect, test } from "@playwright/test";
import { buildDescription, postRentEntry, searchTransactions } from "./helpers.ts";

test("posts a manual entry and finds it in Transactions", async ({ page }) => {
  const description = buildDescription("rent");
  const number = await postRentEntry(page, description);

  await expect(page.getByText(/Enter the amounts/)).toBeVisible();

  await searchTransactions(page, description);

  const row = page.getByRole("row", { name: new RegExp(description) });

  await expect(row).toContainText(number);
  await expect(row).toContainText("Posted");
  await expect(row).toContainText("Dr 5010 Office rent · Cr 1930 Business account");
});

test("reverses a posted entry once", async ({ page }) => {
  const description = buildDescription("reverse");
  const number = await postRentEntry(page, description);

  await searchTransactions(page, description);
  await page.getByRole("button", { name: new RegExp(description) }).click();

  const panel = page.getByRole("complementary", { name: "Entry details" });

  await panel.getByRole("button", { name: "Reverse entry" }).click();
  await panel.getByRole("button", { name: "Reverse", exact: true }).click();

  await expect(page.getByText(/^Reversed with JE-\d+$/)).toBeVisible();
  await expect(panel).toContainText(`Reversal of ${number}`);

  await panel.getByRole("button", { name: /Reverses an earlier entry/ }).click();

  await expect(panel).toContainText(description);
  await expect(panel.getByRole("button", { name: /Reversed by a later entry/ })).toBeVisible();
  await expect(panel.getByRole("button", { name: "Reverse entry" })).toHaveCount(0);
});

test("keeps Post disabled until the entry balances", async ({ page }) => {
  await page.goto("/entries/new?mode=manual");
  await page.getByLabel("Account, line 1").selectOption({ label: "5010 · Office rent" });
  await page.getByLabel("Debit, line 1").fill("1200");
  await page.getByLabel("Account, line 2").selectOption({ label: "1930 · Business account" });
  await page.getByLabel("Credit, line 2").fill("120");

  await expect(page.getByText(/Out of balance by SEK\s1,080\.00/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Post entry" })).toBeDisabled();
});
