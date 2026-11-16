import { expect, test } from "@playwright/test";
import { buildDescription, postRentEntryOnOpenForm, readMoney } from "./helpers.ts";

const RENT_AMOUNT = 1500;
const KEY_FIGURES = ["Cash", "Revenue", "Expenses", "Net income"];

test("loads every dashboard card from the records", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByText("Records balance: debits = credits")).toBeVisible();

  for (const figure of KEY_FIGURES) {
    await expect(page.getByRole("region", { name: figure, exact: true }).getByText(/SEK/).first()).toBeVisible();
  }

  await expect(page.getByRole("img", { name: /Revenue and expenses each month/ })).toBeVisible();
  await expect(page.getByRole("region", { name: "Accounts at a glance" }).getByText("What you have")).toBeVisible();
  await expect(page.getByRole("region", { name: "Health" }).getByText("Drafts waiting to post")).toBeVisible();
  await expect(page.getByRole("region", { name: "Recent activity" }).getByRole("link").first()).toBeVisible();
  await expect(page.getByText(/^Couldn't load/)).toHaveCount(0);
});

test("shows a newly posted entry when you come back to the dashboard", async ({ page }) => {
  const description = buildDescription("dashboard rent");
  const navigation = page.getByRole("navigation", { name: "Main" });
  const expensesFigure = page.getByRole("region", { name: "Expenses", exact: true }).getByText(/^-?SEK/);

  await page.goto("/");

  await expect(expensesFigure).toBeVisible();

  const expensesBefore = readMoney(await expensesFigure.textContent());

  // In-app navigation, not a reload: the dashboard must refresh from the cache the post made stale.
  await navigation.getByRole("link", { name: "New entry" }).click();
  await page.getByRole("link", { name: "Fill in manually" }).click();
  await postRentEntryOnOpenForm(page, description);
  await navigation.getByRole("link", { name: "Dashboard" }).click();

  await expect(page.getByRole("region", { name: "Recent activity" }).getByText(description)).toBeVisible();

  // Other tests may post at the same time, so expenses grow by at least this entry's rent.
  await expect
    .poll(async () => readMoney(await expensesFigure.textContent()))
    .toBeGreaterThanOrEqual(expensesBefore + RENT_AMOUNT);

  await expect(page.getByText("Records balance: debits = credits")).toBeVisible();
});
