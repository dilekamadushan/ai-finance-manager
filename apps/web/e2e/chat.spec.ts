import { expect, test } from "@playwright/test";

const AI_REPLY_TIMEOUT_MS = 90_000;
const QUESTION = "When did we last pay the office rent?";

test("answers a question from the records, shows what it found, and keeps the chat after a reload", async ({
  page,
}) => {
  test.setTimeout(AI_REPLY_TIMEOUT_MS * 2);

  await page.goto("/chat");
  await page.getByLabel("Ask about your finances").fill(QUESTION);
  await page.getByRole("button", { name: "Send" }).click();

  const conversations = page.getByRole("navigation", { name: "Conversations" });
  const chat = page.getByRole("region", { name: "Chat" });

  // The list refreshes with the chat's title once the reply has finished.
  await expect(conversations.getByRole("button", { name: QUESTION })).toBeVisible({ timeout: AI_REPLY_TIMEOUT_MS });
  await expect(page).toHaveURL(/\/chat\?conversationId=/);
  await expect(chat.getByRole("list", { name: "Entries found" })).toBeVisible();
  await expect(chat.getByRole("alert")).toHaveCount(0);

  await page.reload();

  await expect(chat.getByText(QUESTION)).toBeVisible();
  await expect(chat.getByRole("list", { name: "Entries found" })).toBeVisible();
});
