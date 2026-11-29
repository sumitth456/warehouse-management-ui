import { expect, test } from "@playwright/test";
import { apiBaseUrl, loginAs, sidebarLink } from "./helpers";

test.describe("Pallet operations", () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, "technician");
  });

  test("successful pallet loading", async ({ page }) => {
    await sidebarLink(page, "Load Pallet").click();
    const id = `load-${Date.now()}`;
    await page.getByLabel("Pallet number").fill(id);
    await page.getByLabel("Barcode").fill(`BAR-${id}`);
    await page.getByLabel("Product name").fill("Bolts");
    await page.getByLabel("Quantity").fill("25");
    await page.getByLabel("Destination").selectOption({ index: 1 });
    await page.getByRole("button", { name: "Load pallet" }).click();
    await expect(page.getByText(new RegExp(`Loaded ${id}`))).toBeVisible();
  });

  test("duplicate pallet validation", async ({ page }) => {
    const id = `dup-${Date.now()}`;
    await sidebarLink(page, "Load Pallet").click();
    await page.getByLabel("Pallet number").fill(id);
    await page.getByLabel("Barcode").fill(`BAR-${id}`);
    await page.getByLabel("Product name").fill("Item");
    await page.getByLabel("Quantity").fill("1");
    await page.getByLabel("Destination").selectOption({ index: 1 });
    await page.getByRole("button", { name: "Load pallet" }).click();
    await expect(page.getByText(/Loaded/)).toBeVisible();

    await page.getByLabel("Pallet number").fill(id);
    await page.getByLabel("Barcode").fill(`BAR-other-${id}`);
    await page.getByLabel("Product name").fill("Item");
    await page.getByLabel("Quantity").fill("1");
    await page.getByLabel("Destination").selectOption({ index: 2 });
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
    const destValue = await page.locator('select[name="destination_location"] option').nth(1).getAttribute("value");
    await page.getByLabel("Destination").selectOption(destValue!);
    await page.getByRole("button", { name: "Load pallet" }).click();
    await sidebarLink(page, "Warehouse Map").click();
    await page.getByRole("button", { name: new RegExp(`Location ${destValue}`) }).click();
    await page.getByRole("button", { name: "Unload pallet" }).click();
    await page.getByRole("button", { name: "Confirm" }).click();
    await expect(page.getByRole("heading", { name: "Warehouse Map" })).toBeVisible();
  });

  test("occupied location validation", async ({ page }) => {
    const id = `occ-${Date.now()}`;
    const apiBase = apiBaseUrl();
    await sidebarLink(page, "Load Pallet").click();
    await page.getByLabel("Pallet number").fill(`${id}-a`);
    await page.getByLabel("Barcode").fill(`BAR-${id}-a`);
    await page.getByLabel("Product name").fill("A");
    await page.getByLabel("Quantity").fill("1");
    const dest = await page.locator('select[name="destination_location"] option').nth(1).getAttribute("value");
    await page.getByLabel("Destination").selectOption(dest!);
    await page.getByRole("button", { name: "Load pallet" }).click();
    await expect(page.getByText(/Loaded/)).toBeVisible();
    await expect(page.locator(`select option[value="${dest}"]`)).toHaveCount(0);

    const csrf = (await page.context().cookies()).find((c) => c.name === "csrftoken")?.value;
    const res = await page.request.post(`${apiBase}/api/pallets/load/`, {
      headers: csrf ? { "X-CSRFToken": csrf } : {},
      data: {
        pallet_number: `${id}-b`,
        barcode: `BAR-${id}-b`,
        product_name: "B",
        quantity: 1,
        destination_location: dest,
      },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.error).toMatch(/occupied/i);
  });
});