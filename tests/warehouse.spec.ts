import { expect, test } from "@playwright/test";
import { loginAs, sidebarLink } from "./helpers";

test.describe("Warehouse map", () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, "admin");
  });

  test("warehouse map visibility", async ({ page }) => {
    await sidebarLink(page, "Warehouse Map").click();
    await expect(page.getByRole("heading", { name: "Warehouse Map" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Location A1/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Location E5/ })).toBeVisible();
  });

  test("warehouse state updates after operation", async ({ page }) => {
    await sidebarLink(page, "Load Pallet").click();
    const suffix = Date.now();
    await page.getByLabel("Pallet number").fill(`PLT-${suffix}`);
    await page.getByLabel("Barcode").fill(`BC-${suffix}`);
    await page.getByLabel("Product name").fill("Test Widget");
    await page.getByLabel("Quantity").fill("10");
    await page.getByLabel("Destination").selectOption({ index: 1 });
    await page.getByRole("button", { name: "Load pallet" }).click();
    await expect(page.getByText(/Loaded PLT-/)).toBeVisible();
    await sidebarLink(page, "Warehouse Map").click();
    await expect(page.getByText(/Occupied/).first()).toBeVisible();
  });
});