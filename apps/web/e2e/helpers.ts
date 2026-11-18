import { expect, type Page } from "@playwright/test";
import type { TwoLineEntry } from "./types.ts";

/** Unique per run, so tests can find their own entries in the shared demo data. */
export const buildDescription = (label: string) => `E2E ${label} ${Date.now()}`;

/** Opens the manual form and posts a two-line rent entry; returns the toast's entry number. */
export const postRentEntry = async (page: Page, description: string) => {
  await page.goto("/entries/new?mode=manual");

  return postRentEntryOnOpenForm(page, description);
};

/** Fills the open manual form with one debit and one credit line of the same amount. */
export const fillTwoLineEntry = async (
  page: Page,
  { description, debitAccount, creditAccount, amount }: TwoLineEntry
) => {
  await page.getByLabel("Description").fill(description);
  await page.getByLabel("Account, line 1").selectOption({ label: debitAccount });
  await page.getByLabel("Debit, line 1").fill(amount);
  await page.getByLabel("Account, line 2").selectOption({ label: creditAccount });
  await page.getByLabel("Credit, line 2").fill(amount);

  await expect(page.getByText("Balanced.")).toBeVisible();
};

/** Posts what the form holds and returns the entry number from the toast. */
export const postFormEntry = async (page: Page) => {
  await page.getByRole("button", { name: "Post entry" }).click();

  const toast = page.getByText(/^Posted JE-\d+$/);

  await expect(toast).toBeVisible();

  return (await toast.textContent())!.replace("Posted ", "");
};

/** Posts a rent entry on the manual form that is already open, so the app keeps its cached data. */
export const postRentEntryOnOpenForm = async (page: Page, description: string) => {
  await fillTwoLineEntry(page, {
    description,
    debitAccount: "5010 · Office rent",
    creditAccount: "1930 · Business account",
    amount: "1500",
  });

  return postFormEntry(page);
};

export const searchTransactions = async (page: Page, text: string) => {
  await page.goto("/transactions");
  await page.getByLabel("Search transactions").fill(text);
};

/** "SEK 85,852" or "-SEK 1,200" as a number, to compare figures before and after a change. */
export const readMoney = (text: string | null) => Number((text ?? "").replace(/[^\d.-]/g, ""));
