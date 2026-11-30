import { expect, test } from "@playwright/test";
import { creds, loginAs } from "./helpers";

test.describe("Authentication", () => {
  test("invalid login shows error and stays on login page", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Username").fill("not_a_valid_demo_user");
    await page.getByLabel("Password").fill("wrong-password-value-01");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByText(/Invalid credentials or account inactive/i)).toBeVisible();
  });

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