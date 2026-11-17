import { expect, test, type Page } from "@playwright/test";

/** Codes and names are unique per user and the demo data grows, so each run uses its own. */
const buildAccountCode = () => `9${String(Date.now()).slice(-6)}`;

const findAccountRow = (page: Page, code: string, accountName: string) =>
  page.getByRole("button", { name: new RegExp(`${code}\\s*${accountName}`) });

test("adds a sub-account, renames it, archives and restores it, and leaves it archived", async ({ page }) => {
  const code = buildAccountCode();
  const name = `E2E petty cash ${code}`;
  const panel = page.getByRole("complementary", { name: "Account details" });

  await page.goto("/accounts");
  await page.getByRole("button", { name: "Add account" }).click();
  await panel.getByLabel(/^Code/).fill(code);
  await panel.getByLabel(/^Name/).fill(name);
  await panel.getByLabel("Parent account").selectOption({ label: "1930 · Business account" });
  await panel.getByRole("button", { name: "Add account" }).click();

  await expect(page.getByText("Account added")).toBeVisible();

  await findAccountRow(page, code, name).click();
  await panel.getByLabel(/^Name/).fill(`${name} renamed`);
  await panel.getByRole("button", { name: "Save changes" }).click();

  await expect(findAccountRow(page, code, `${name} renamed`)).toBeVisible();

  await findAccountRow(page, code, `${name} renamed`).click();
  await panel.getByRole("button", { name: "Archive account" }).click();
  await panel.getByRole("button", { name: "Archive", exact: true }).click();

  await expect(findAccountRow(page, code, `${name} renamed`)).toHaveCount(0);

  await page.getByLabel("Show archived").click();

  await expect(page.getByLabel("Show archived")).toBeChecked();

  await findAccountRow(page, code, `${name} renamed`).click();
  await panel.getByRole("button", { name: "Restore account" }).click();

  await expect(page.getByText(new RegExp(`^Restored ${code}`))).toBeVisible();

  // Archived again, so runs on a local stack don't leave test accounts in the pickers.
  await panel.getByRole("button", { name: "Archive account" }).click();
  await panel.getByRole("button", { name: "Archive", exact: true }).click();

  await expect(page.getByText(new RegExp(`^Archived ${code}`))).toBeVisible();
});

test("locks the code and type of an account that entries use", async ({ page }) => {
  const panel = page.getByRole("complementary", { name: "Account details" });

  await page.goto("/accounts");
  await page.getByRole("button", { name: /1930\s*Business account/ }).click();

  await expect(panel.getByLabel(/^Code/)).toBeDisabled();
  await expect(panel.getByLabel(/^Type/)).toBeDisabled();
  await expect(panel.getByLabel(/^Name/)).toBeEnabled();
});
