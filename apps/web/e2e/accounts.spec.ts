import { expect, test, type Page } from "@playwright/test";

/** Codes and names are unique per user and the demo data grows, so each run uses its own. */
const buildAccountCode = () => `9${String(Date.now()).slice(-6)}`;

const findAccountRow = (page: Page, code: string, accountName: string) =>
  page.getByRole("link", { name: new RegExp(`${code}\\s*${accountName}`) });

const archiveOpenAccount = async (page: Page, code: string) => {
  await page.getByRole("button", { name: "Archive account" }).click();
  await page.getByRole("button", { name: "Archive", exact: true }).click();

  await expect(page.getByText(new RegExp(`^Archived ${code}`))).toBeVisible();
};

test("adds a sub-account, renames it, archives and restores it, and leaves it archived", async ({ page }) => {
  const code = buildAccountCode();
  const name = `E2E petty cash ${code}`;

  await page.goto("/accounts");
  await page.getByRole("link", { name: "Add account" }).click();
  await page.getByLabel(/^Code/).fill(code);
  await page.getByLabel(/^Name/).fill(name);
  await page.getByLabel(/^Parent account/).selectOption({ label: "1930 · Business account" });
  await page.getByRole("button", { name: "Add account" }).click();

  await expect(page.getByText("Account added")).toBeVisible();

  await findAccountRow(page, code, name).click();
  await page.getByLabel(/^Name/).fill(`${name} renamed`);
  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(findAccountRow(page, code, `${name} renamed`)).toBeVisible();

  await findAccountRow(page, code, `${name} renamed`).click();
  await archiveOpenAccount(page, code);
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Accounts" }).click();

  await expect(findAccountRow(page, code, `${name} renamed`)).toHaveCount(0);

  await page.getByLabel("Show archived").click();

  await expect(page.getByLabel("Show archived")).toBeChecked();

  await findAccountRow(page, code, `${name} renamed`).click();
  await page.getByRole("button", { name: "Restore account" }).click();

  await expect(page.getByText(new RegExp(`^Restored ${code}`))).toBeVisible();

  // Archived again, so runs on a local stack don't leave test accounts in the pickers.
  await archiveOpenAccount(page, code);
});

test("locks the code and type of an account that entries use", async ({ page }) => {
  await page.goto("/accounts");
  await page.getByRole("link", { name: /1930\s*Business account/ }).click();

  await expect(page.getByLabel(/^Code/)).toBeDisabled();
  await expect(page.getByLabel(/^Type/)).toBeDisabled();
  await expect(page.getByLabel(/^Name/)).toBeEnabled();
});
