import { expect, test } from "@playwright/test";

const AI_REPLY_TIMEOUT_MS = 90_000;
const QUESTION = "How much did we spend on office rent last month?";

test("rates an AI answer 👎 with what was wrong, and the rating is still there after a reload", async ({ page }) => {
  test.setTimeout(AI_REPLY_TIMEOUT_MS * 2);

  await page.goto("/chat");
  await page.getByLabel("Ask about your finances").fill(QUESTION);
  await page.getByRole("button", { name: "Send" }).click();

  const chat = page.getByRole("region", { name: "Chat" });
  const notHelpful = chat.getByRole("button", { name: "Not helpful" });

  // The buttons appear once the reply has finished and been saved.
  await expect(notHelpful).toBeVisible({ timeout: AI_REPLY_TIMEOUT_MS });
  await expect(page).toHaveURL(/\/chat\?conversationId=/);

  await notHelpful.click();
  await chat.getByLabel("What was wrong? (optional)").fill("It should list each month separately");

  const commentSaved = page.waitForResponse(
    (response) => response.url().endsWith("/feedback") && response.request().postData()?.includes("separately") === true
  );

  await chat.getByRole("button", { name: "Send feedback" }).click();

  expect((await commentSaved).status()).toBe(200);
  await expect(chat.getByText("Thanks for the feedback.")).toBeVisible();

  await page.reload();

  await expect(chat.getByText(QUESTION)).toBeVisible();
  await expect(chat.getByRole("button", { name: "Not helpful" })).toHaveAttribute("aria-pressed", "true");
  await expect(chat.getByRole("button", { name: "Helpful", exact: true })).toHaveAttribute("aria-pressed", "false");
});
