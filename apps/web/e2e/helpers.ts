import { expect, type Page } from "@playwright/test";

/** Unique per run, so tests can find their own entries in the shared demo books. */
export const buildDescription = (label: string) => `E2E ${label} ${Date.now()}`;

/** Fills and posts a two-line rent entry through the manual form; returns the toast's entry number. */
export const postRentEntry = async (page: Page, description: string) => {
  await page.goto("/entries/new?mode=manual");
  await page.getByLabel("Description").fill(description);
  await page.getByLabel("Account, line 1").selectOption({ label: "5010 · Office rent" });
  await page.getByLabel("Debit, line 1").fill("1500");
  await page.getByLabel("Account, line 2").selectOption({ label: "1930 · Business account" });
  await page.getByLabel("Credit, line 2").fill("1500");

  await expect(page.getByText("Balanced.")).toBeVisible();

  await page.getByRole("button", { name: "Post entry" }).click();

  const toast = page.getByText(/^Posted JE-\d+$/);

  await expect(toast).toBeVisible();

  return (await toast.textContent())!.replace("Posted ", "");
};

export const searchTransactions = async (page: Page, text: string) => {
  await page.goto("/transactions");
  await page.getByLabel("Search transactions").fill(text);
};
