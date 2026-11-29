import { expect, test } from "@playwright/test";
import { loginAs, sidebarLink } from "./helpers";

test.describe("Administration", () => {
  test("technician cannot access administration", async ({ page }) => {
    await loginAs(page, "technician");
    await expect(page.getByRole("link", { name: "User Management" })).toHaveCount(0);
    await page.goto("/admin/users");
    await expect(page.getByRole("heading", { name: "Unauthorized" })).toBeVisible();
  });

  test("admin can create a user", async ({ page }) => {
    await loginAs(page, "admin");
    await sidebarLink(page, "User Management").click();
    const name = `e2e_user_${Date.now()}`;
    await page.getByPlaceholder("Username").fill(name);
    await page.getByPlaceholder("Password").fill("password123");
    await page.getByRole("button", { name: "Create user" }).click();
    await expect(page.getByText(`Created user ${name}`)).toBeVisible();
    await expect(page.getByRole("cell", { name })).toBeVisible();
  });
});