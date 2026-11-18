import { expect, test } from "@playwright/test";
import { buildDescription, fillTwoLineEntry, postFormEntry, postRentEntry, searchTransactions } from "./helpers.ts";

test("posts a manual entry and finds it in Transactions", async ({ page }) => {
  const description = buildDescription("rent");
  const entryNumber = await postRentEntry(page, description);

  await expect(page.getByText(/Enter the amounts/)).toBeVisible();

  await searchTransactions(page, description);

  const row = page.getByRole("row", { name: new RegExp(description) });

  await expect(row).toContainText(entryNumber);
  await expect(row).toContainText("Posted");
  await expect(row).toContainText("Dr 5010 Office rent · Cr 1930 Business account");
});

test("reverses a posted entry once", async ({ page }) => {
  const description = buildDescription("reverse");
  const entryNumber = await postRentEntry(page, description);

  await searchTransactions(page, description);
  await page.getByRole("button", { name: new RegExp(description) }).click();

  const panel = page.getByRole("complementary", { name: "Entry details" });

  await panel.getByRole("button", { name: "Reverse entry" }).click();
  await panel.getByRole("button", { name: "Reverse", exact: true }).click();

  await expect(page.getByText(/^Reversed with JE-\d+$/)).toBeVisible();
  await expect(panel).toContainText(`Reversal of ${entryNumber}`);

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

test("clears the balance message once the entry is posted", async ({ page }) => {
  await page.goto("/entries/new?mode=manual");
  await page.getByLabel("Description").fill(buildDescription("balance"));
  await page.getByLabel("Account, line 1").selectOption({ label: "5010 · Office rent" });
  await page.getByLabel("Debit, line 1").fill("1200");
  await page.getByLabel("Account, line 2").selectOption({ label: "1930 · Business account" });
  await page.getByLabel("Credit, line 2").fill("120");

  await expect(page.getByText(/Out of balance by SEK\s1,080\.00/)).toBeVisible();

  await page.getByLabel("Credit, line 2").fill("1200");

  await expect(page.getByText("Balanced.")).toBeVisible();
  await expect(page.getByText(/Out of balance/)).toHaveCount(0);

  await page.getByRole("button", { name: "Post entry" }).click();

  await expect(page.getByText(/^Posted JE-\d+$/)).toBeVisible();
  await expect(page.getByText(/Out of balance/)).toHaveCount(0);
  await expect(page.getByText("Balanced.")).toHaveCount(0);
  await expect(page.getByText(/Enter the amounts/)).toBeVisible();
  await expect(page.getByLabel("Description")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Post entry" })).toBeDisabled();
});

test("posts an entry in another currency at the stored rate, on accounts in the base currency", async ({ page }) => {
  const description = buildDescription("usd subscription");

  await page.goto("/entries/new?mode=manual");
  await page.getByLabel("Currency").selectOption("USD");

  // The stored rate is shown, not asked for.
  await expect(page.getByText("1 USD = 10.5 SEK")).toBeVisible();
  await expect(page.getByLabel(/Exchange rate/)).toHaveCount(0);

  await fillTwoLineEntry(page, {
    description,
    debitAccount: "5420 · Software subscriptions",
    creditAccount: "1930 · Business account",
    amount: "100",
  });

  // The form shows what it will be in the base currency before posting.
  await expect(page.getByText(/\$100\.00 ≈ SEK\s1,050\.00/)).toBeVisible();

  const entryNumber = await postFormEntry(page);

  await searchTransactions(page, description);

  const row = page.getByRole("row", { name: new RegExp(description) });

  await expect(row).toContainText(entryNumber);
  await expect(row).toContainText("Posted");
  await expect(row).toContainText(/\$\s?100\.00/);
});

test("refuses a line on an account in a third currency, and says so on that line", async ({ page }) => {
  await page.goto("/entries/new?mode=manual");
  await page.getByLabel("Currency").selectOption("USD");

  await fillTwoLineEntry(page, {
    description: buildDescription("usd into eur account"),
    debitAccount: "1940 · EUR account",
    creditAccount: "1930 · Business account",
    amount: "100",
  });

  await page.getByRole("button", { name: "Post entry" }).click();

  await expect(page.getByText("Account 1940 is in another currency than this entry")).toBeVisible();
  await expect(page.getByText(/^Posted JE-\d+$/)).toHaveCount(0);
});

test("shows an account in another currency in its own currency in the reports, next to SEK", async ({ page }) => {
  await page.goto("/entries/new?mode=manual");
  await page.getByLabel("Currency").selectOption("EUR");

  await fillTwoLineEntry(page, {
    description: buildDescription("eur transfer"),
    debitAccount: "1940 · EUR account",
    creditAccount: "1930 · Business account",
    amount: "1000",
  });

  await postFormEntry(page);

  await page.goto("/reports/trial-balance");

  // Other tests may move euros too, so only check the balance shows in euros under the SEK figure.
  const eurAccountRow = page.getByRole("row", { name: /1940 EUR account/ });

  await expect(eurAccountRow).toContainText(/€\s?[\d,]+\.\d{2}/);
});
