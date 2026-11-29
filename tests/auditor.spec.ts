import { expect, test } from "@playwright/test";
import { loginAs, sidebarLink } from "./helpers";

test.describe("Auditor restrictions", () => {
  test("auditor cannot load or unload", async ({ page }) => {
    await loginAs(page, "auditor");
    await expect(page.getByRole("link", { name: "Load Pallet" })).toHaveCount(0);
    await sidebarLink(page, "Warehouse Map").click();
    await page.getByRole("button", { name: /Location B2/i }).click();
    await expect(page.getByRole("button", { name: "Unload pallet" })).toHaveCount(0);
  });

  test("dashboard displays seven-day history", async ({ page }) => {
    await loginAs(page, "auditor");
    await page.getByRole("link", { name: "Auditor Analytics" }).click();
    await expect(page.getByRole("heading", { name: "Auditor Analytics" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /7-day occupancy/i })
    ).toBeVisible();
    await expect(page.locator(".recharts-wrapper")).toBeVisible();
  });
});