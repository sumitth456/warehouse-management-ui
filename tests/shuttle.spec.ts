import { expect, test } from "@playwright/test";
import { loginAs, sidebarLink } from "./helpers";

test.describe("Shuttle status", () => {
  test("technician can view shuttle data from API", async ({ page }) => {
    await loginAs(page, "technician");
    await sidebarLink(page, "Shuttle Status").click();
    await expect(page.getByRole("heading", { name: "Shuttle Status" })).toBeVisible();
    const alpha = page.getByRole("article").filter({ hasText: "Alpha Shuttle" });
    await expect(alpha).toBeVisible();
    await expect(alpha.getByText("Status: Idle")).toBeVisible();
    await expect(alpha.getByText("92%")).toBeVisible();
  });
});