import { expect, test } from "@playwright/test";

// The demo data grows as tests and people add entries, so assertions never depend on counts or page 1.
test("lists the demo entries and narrows them by search and status", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Transactions" }).first().click();

  await expect(page).toHaveURL(/\/transactions$/);
  await expect(page.getByRole("row").nth(1)).toBeVisible();

  await page.getByLabel("Search transactions").fill("Owner investment");

  await expect(page.getByRole("cell", { name: /Owner investment/ })).toBeVisible();
  await expect(page.getByRole("cell", { name: /Office rent, November/ })).toHaveCount(0);

  await page.getByRole("button", { name: "Drafts" }).click();

  await expect(page).toHaveURL(/status=draft/);
  await expect(page.getByText("No transactions match")).toBeVisible();
});
