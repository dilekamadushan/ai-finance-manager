import { expect, test } from "@playwright/test";
import { searchTransactions } from "./helpers.ts";

const AI_REPLY_TIMEOUT_MS = 90_000;

// A different amount each run: the agent checks for duplicates, and a repeated sentence rightly asks first.
const buildUniqueAmount = () => String(300 + (Date.now() % 600));

test("drafts an entry from a sentence, and posting posts that same draft", async ({ page }) => {
  test.setTimeout(AI_REPLY_TIMEOUT_MS * 2);

  const amount = buildUniqueAmount();

  await page.goto("/entries/new");

  await page
    .getByLabel("Describe a transaction")
    .fill(`I paid ${amount} SEK for printer paper today from the business account`);

  await page.getByRole("button", { name: "Send" }).click();

  await expect(page.getByText("Draft · suggested by AI")).toBeVisible({ timeout: AI_REPLY_TIMEOUT_MS });
  await expect(page.getByText("Balanced.")).toBeVisible();

  await page.getByRole("button", { name: "Post entry" }).click();

  const postedToast = page.getByText(/^Posted JE-\d+$/);

  await expect(postedToast).toBeVisible();

  const entryNumber = (await postedToast.textContent())!.replace("Posted ", "");

  // The AI's draft itself was posted: its entryNumber is posted, and no second entry was created from the form.
  await searchTransactions(page, entryNumber.replace("JE-", ""));

  const row = page.getByRole("row", { name: new RegExp(entryNumber) });

  await expect(row).toHaveCount(1);
  await expect(row).toContainText("Posted");
  await expect(row).toContainText(amount);
});

test("suggests accounts in the manual form, and Apply fills a balanced entry", async ({ page }) => {
  test.setTimeout(AI_REPLY_TIMEOUT_MS * 2);

  await page.goto("/entries/new?mode=manual");

  await page.getByLabel("Debit, line 1").fill("12000");
  await page.getByLabel("Description").fill("Office rent for December");

  const hint = page.getByRole("region", { name: "Suggested accounts" });

  await expect(hint).toBeVisible({ timeout: AI_REPLY_TIMEOUT_MS });
  await expect(hint).toContainText("Dr");
  await expect(hint).toContainText("Cr");

  await hint.getByRole("button", { name: "Apply" }).click();

  // Nothing is posted: the suggestion only fills the form.
  await expect(page.getByLabel("Account, line 1")).not.toHaveValue("");
  await expect(page.getByLabel("Account, line 2")).not.toHaveValue("");
  await expect(page.getByText("Balanced.")).toBeVisible();
});

test("posting an AI draft with another account tells the AI the user's choice", async ({ page }) => {
  test.setTimeout(AI_REPLY_TIMEOUT_MS * 2);

  const amount = buildUniqueAmount();

  await page.goto("/entries/new");

  await page
    .getByLabel("Describe a transaction")
    .fill(`I paid ${amount} SEK for printer paper today from the business account`);

  await page.getByRole("button", { name: "Send" }).click();

  await expect(page.getByText("Draft · suggested by AI")).toBeVisible({ timeout: AI_REPLY_TIMEOUT_MS });

  // The user records it under an account the draft doesn't use.
  const debitAccount = page.getByLabel("Account, line 1");
  const draftedAccountIds = [await debitAccount.inputValue(), await page.getByLabel("Account, line 2").inputValue()];
  const otherAccountId = await debitAccount
    .locator("option")
    .evaluateAll(
      (options, usedIds) =>
        options.map((option) => (option as HTMLOptionElement).value).find((value) => value && !usedIds.includes(value)),
      draftedAccountIds
    );

  await debitAccount.selectOption(otherAccountId!);

  const correctionResponse = page.waitForResponse((response) => response.url().endsWith("/corrections"), {
    timeout: AI_REPLY_TIMEOUT_MS,
  });

  await page.getByRole("button", { name: "Post entry" }).click();

  await expect(page.getByText(/^Posted JE-\d+$/)).toBeVisible();
  expect((await correctionResponse).status()).toBe(204);
});
