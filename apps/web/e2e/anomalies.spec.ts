import { expect, test } from "@playwright/test";
import { buildDescription, postRentEntry } from "./helpers.ts";

// A check reads the last 30 days with real Claude, then judges each finding: about a minute, sometimes more.
const DETECTION_TIMEOUT_MS = 180_000;
const PAGE_TIMEOUT_MS = 60_000;

test("Check now flags the same rent paid twice", async ({ page }) => {
  // A check started by the posts may already be running; the one covering both copies may come after it.
  test.setTimeout(DETECTION_TIMEOUT_MS * 2 + PAGE_TIMEOUT_MS);

  const description = buildDescription("rent paid twice");
  const firstNumber = await postRentEntry(page, description);
  const secondNumber = await postRentEntry(page, description);

  await page.goto("/alerts");
  await page.getByRole("button", { name: "Check now" }).click();

  await expect(page.getByRole("button", { name: /Checking/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Check now" })).toBeVisible({ timeout: DETECTION_TIMEOUT_MS });
  await expect(page.getByText("The last check didn't finish")).toBeHidden();

  // The model words and types the alert; at least one must name one of the two copies.
  const alertForTheRent = page
    .getByRole("list", { name: "Alerts list" })
    .getByRole("button", { name: new RegExp(`· (${firstNumber}|${secondNumber}) ·`) });

  await expect(alertForTheRent.first()).toBeVisible({ timeout: DETECTION_TIMEOUT_MS });
});

test("posting an entry starts a check by itself, without Check now", async ({ page }) => {
  test.setTimeout(PAGE_TIMEOUT_MS * 2);

  await postRentEntry(page, buildDescription("check after posting"));
  await page.goto("/alerts");

  // The e2e stack waits a few seconds after the last post; what the check finds is the test above's concern.
  await expect(page.getByRole("button", { name: /Checking/ })).toBeVisible({ timeout: PAGE_TIMEOUT_MS });
});
