import { expect, test } from "@playwright/test";
import { creds, loginAs } from "./helpers";

test.describe("Authentication", () => {
  test("admin login", async ({ page }) => {
    await loginAs(page, "admin");
    await expect(page.getByText("WMS Console")).toBeVisible();
    await expect(page.getByText(creds("admin").username)).toBeVisible();
  });

  test("auditor login", async ({ page }) => {
    await loginAs(page, "auditor");
    await expect(page.getByText(/demo_auditor · AUDITOR/)).toBeVisible();
  });

  test("technician login", async ({ page }) => {
    await loginAs(page, "technician");
    await expect(page.getByText(/demo_technician · TECHNICIAN/)).toBeVisible();
  });
});