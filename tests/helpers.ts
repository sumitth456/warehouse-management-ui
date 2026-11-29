import { Page } from "@playwright/test";

const EVAL_KEYS = {
  admin: ["EVAL_ADMIN_USERNAME", "EVAL_ADMIN_PASSWORD"] as const,
  auditor: ["EVAL_AUDITOR_USERNAME", "EVAL_AUDITOR_PASSWORD"] as const,
  technician: ["EVAL_TECHNICIAN_USERNAME", "EVAL_TECHNICIAN_PASSWORD"] as const,
};

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || !value.trim()) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        "Set EVAL_* credentials in .env (see .env.example) before running Playwright tests."
    );
  }
  return value;
}

export function creds(role: "admin" | "auditor" | "technician") {
  const [uKey, pKey] = EVAL_KEYS[role];
  return {
    username: requireEnv(uKey),
    password: requireEnv(pKey),
  };
}

export async function loginAs(page: Page, role: "admin" | "auditor" | "technician") {
  const { username, password } = creds(role);
  await page.goto("/login");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL((url) => !url.pathname.includes("/login"));
}

export function sidebarLink(page: Page, name: string) {
  return page.locator("aside").getByRole("link", { name, exact: true });
}

export function apiBaseUrl(): string {
  const url = process.env.API_BASE_URL || process.env.VITE_API_BASE_URL;
  if (!url || !url.trim()) {
    throw new Error(
      "Missing API_BASE_URL or VITE_API_BASE_URL. Set one in .env for Playwright API checks."
    );
  }
  return url.trim().replace(/\/$/, "");
}