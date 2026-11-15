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
