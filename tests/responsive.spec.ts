import { expect, test } from "@playwright/test";
import { loginAs, sidebarLink } from "./helpers";

test.describe("Mobile layout", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("warehouse map is usable on a narrow viewport", async ({ page }) => {
    await loginAs(page, "admin");
    await sidebarLink(page, "Warehouse Map").click();
    await expect(page.getByRole("heading", { name: "Warehouse Map" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Location A1 / })).toBeVisible();
    await expect(page.getByRole("button", { name: /Location E5 / })).toBeVisible();
  });
});