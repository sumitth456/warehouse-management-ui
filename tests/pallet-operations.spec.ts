import { expect, test } from "@playwright/test";
import {
  apiBaseUrl,
  firstFreeDestinationValue,
  loginAs,
  releasePriorTestPallets,
  sidebarLink,
} from "./helpers";

test.describe("Pallet operations", () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, "technician");
    await releasePriorTestPallets(page);
  });

  test("successful pallet loading", async ({ page }) => {
    await sidebarLink(page, "Load Pallet").click();
    const id = `load-${Date.now()}`;
    await page.getByLabel("Pallet number").fill(id);
    await page.getByLabel("Barcode").fill(`BAR-${id}`);
    await page.getByLabel("Product name").fill("Bolts");
    await page.getByLabel("Quantity").fill("25");
    const dest = await firstFreeDestinationValue(page);
    await page.getByLabel("Destination").selectOption(dest);
    await page.getByRole("button", { name: "Load pallet" }).click();
    await expect(page.getByText(new RegExp(`Loaded ${id}`))).toBeVisible();
  });

  test("duplicate pallet validation", async ({ page }) => {
    const id = `dup-${Date.now()}`;
    await sidebarLink(page, "Load Pallet").click();
    const destFirst = await firstFreeDestinationValue(page);
    await page.getByLabel("Pallet number").fill(id);
    await page.getByLabel("Barcode").fill(`BAR-${id}`);
    await page.getByLabel("Product name").fill("Item");
    await page.getByLabel("Quantity").fill("1");
    await page.getByLabel("Destination").selectOption(destFirst);
    await page.getByRole("button", { name: "Load pallet" }).click();
    await expect(page.getByText(new RegExp(`Loaded ${id}`))).toBeVisible();

    const destSecond = await firstFreeDestinationValue(page);
    await page.getByLabel("Pallet number").fill(id);
    await page.getByLabel("Barcode").fill(`BAR-other-${id}`);
    await page.getByLabel("Product name").fill("Item");
    await page.getByLabel("Quantity").fill("1");
    await page.getByLabel("Destination").selectOption(destSecond);
    await page.getByRole("button", { name: "Load pallet" }).click();
    await expect(page.getByText(/Pallet number already exists/i)).toBeVisible();
  });

  test("successful pallet unloading", async ({ page }) => {
    const id = `unload-${Date.now()}`;
    await sidebarLink(page, "Load Pallet").click();
    await page.getByLabel("Pallet number").fill(id);
    await page.getByLabel("Barcode").fill(`BAR-${id}`);
    await page.getByLabel("Product name").fill("Crates");
    await page.getByLabel("Quantity").fill("4");
    const destValue = await firstFreeDestinationValue(page);
    await page.getByLabel("Destination").selectOption(destValue);
    await page.getByRole("button", { name: "Load pallet" }).click();
    await expect(page.getByText(new RegExp(`Loaded ${id}`))).toBeVisible();

    await sidebarLink(page, "Warehouse Map").click();
    const destCell = page.getByRole("button", {
      name: new RegExp(`^Location ${destValue} `),
    });
    await expect(destCell).toHaveAttribute(
      "aria-label",
      `Location ${destValue} Occupied`,
      { timeout: 15_000 }
    );
    await destCell.click();

    const drawer = page.getByRole("dialog");
    await expect(drawer.getByRole("heading", { name: `Location ${destValue}` })).toBeVisible();
    await expect(drawer.getByText(id, { exact: true })).toBeVisible();
    await expect(drawer.getByText("Crates")).toBeVisible();
    await expect(page.getByRole("button", { name: "Unload pallet" })).toBeVisible();

    await page.getByRole("button", { name: "Unload pallet" }).click();
    await page.getByRole("button", { name: "Confirm" }).click();
    await expect(page.getByRole("heading", { name: "Warehouse Map" })).toBeVisible();
    await expect(destCell).toHaveAttribute(
      "aria-label",
      `Location ${destValue} Free`,
      { timeout: 15_000 }
    );
  });

  test("occupied location validation", async ({ page }) => {
    const id = `occ-${Date.now()}`;
    const apiBase = apiBaseUrl();
    await sidebarLink(page, "Load Pallet").click();
    await page.getByLabel("Pallet number").fill(`${id}-a`);
    await page.getByLabel("Barcode").fill(`BAR-${id}-a`);
    await page.getByLabel("Product name").fill("A");
    await page.getByLabel("Quantity").fill("1");
    const dest = await firstFreeDestinationValue(page);
    await page.getByLabel("Destination").selectOption(dest);
    await page.getByRole("button", { name: "Load pallet" }).click();
    await expect(page.getByText(/Loaded/)).toBeVisible();
    await expect(page.locator(`select option[value="${dest}"]`)).toHaveCount(0);

    const { status, body } = await page.evaluate(
      async ({ base, destCode, palletNumber, barcode }) => {
        const csrfRes = await fetch(`${base}/api/auth/csrf/`, { credentials: "include" });
        const csrfJson = (await csrfRes.json()) as { csrfToken?: string };
        const token = csrfJson.csrfToken ?? "";
        const res = await fetch(`${base}/api/pallets/load/`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": token,
          },
          body: JSON.stringify({
            pallet_number: palletNumber,
            barcode,
            product_name: "B",
            quantity: 1,
            destination_location: destCode,
          }),
        });
        const payload = (await res.json()) as { error?: string };
        return { status: res.status, body: payload };
      },
      {
        base: apiBase,
        destCode: dest!,
        palletNumber: `${id}-b`,
        barcode: `BAR-${id}-b`,
      }
    );
    expect(status).toBe(400);
    expect(body.error).toMatch(/occupied/i);
  });
});