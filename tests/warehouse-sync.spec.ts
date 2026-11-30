import { expect, test } from "@playwright/test";
import {
  firstFreeDestinationValue,
  loginAs,
  releasePriorTestPallets,
  sidebarLink,
} from "./helpers";

test.describe("Cross-session warehouse refresh", () => {
  test("map shows new occupancy within 5s after load in another session", async ({ browser }) => {
    const mapContext = await browser.newContext();
    const loadContext = await browser.newContext();
    const mapPage = await mapContext.newPage();
    const loadPage = await loadContext.newPage();

    try {
      await loginAs(mapPage, "admin");
      await loginAs(loadPage, "technician");
      await releasePriorTestPallets(loadPage);

      await sidebarLink(mapPage, "Warehouse Map").click();
      await expect(mapPage.getByRole("heading", { name: "Warehouse Map" })).toBeVisible();

      const id = `sync-${Date.now()}`;
      await sidebarLink(loadPage, "Load Pallet").click();
      const dest = await firstFreeDestinationValue(loadPage);
      await loadPage.getByLabel("Pallet number").fill(id);
      await loadPage.getByLabel("Barcode").fill(`BAR-${id}`);
      await loadPage.getByLabel("Product name").fill("Cross-session");
      await loadPage.getByLabel("Quantity").fill("1");
      await loadPage.getByLabel("Destination").selectOption(dest);
      await loadPage.getByRole("button", { name: "Load pallet" }).click();
      await expect(loadPage.getByText(new RegExp(`Loaded ${id}`))).toBeVisible();

      const destCell = mapPage.getByRole("button", {
        name: new RegExp(`^Location ${dest} `),
      });
      await expect(destCell).toHaveAttribute("aria-label", `Location ${dest} Occupied`, {
        timeout: 5_000,
      });
    } finally {
      await mapContext.close();
      await loadContext.close();
    }
  });
});