import { expect, Page } from "@playwright/test";

/** Matches disposable Playwright pallet numbers only (not manual audit data). */
const TEST_PALLET_PATTERN = /^(load-|dup-|unload-|occ-|PLT-)/;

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

/** First enabled free destination in the Load Pallet form (skips placeholder). */
export async function firstFreeDestinationValue(page: Page): Promise<string> {
  const select = page.locator('select[name="destination_location"]');
  await expect(select).toBeVisible();
  let dest = "";
  await expect
    .poll(
      async () => {
        dest = await select.evaluate((el) => {
          const sel = el as HTMLSelectElement;
          for (const o of sel.options) {
            if (!o.disabled && o.value && /^[A-E][1-5]$/.test(o.value)) {
              return o.value;
            }
          }
          return "";
        });
        return dest;
      },
      { message: "No free warehouse location for test", timeout: 15_000 }
    )
    .toMatch(/^[A-E][1-5]$/);
  return dest;
}

/** Unload active pallets created by Playwright prefixes to free test slots. */
export async function releasePriorTestPallets(page: Page): Promise<number> {
  const apiBase = apiBaseUrl();
  const patternSource = TEST_PALLET_PATTERN.source;
  return page.evaluate(
    async ({ base, patternSource: pat }) => {
      const pattern = new RegExp(pat);
      const csrfRes = await fetch(`${base}/api/auth/csrf/`, { credentials: "include" });
      const csrfJson = (await csrfRes.json()) as { csrfToken?: string };
      const token = csrfJson.csrfToken ?? "";
      const mapRes = await fetch(`${base}/api/warehouse/map/`, {
        credentials: "include",
        headers: { "X-CSRFToken": token },
      });
      const map = (await mapRes.json()) as {
        locations: Array<{
          pallet_id: number | null;
          pallet_summary?: { pallet_number: string } | null;
        }>;
      };
      const ids: number[] = [];
      for (const loc of map.locations ?? []) {
        const pn = loc.pallet_summary?.pallet_number;
        if (loc.pallet_id && pn && pattern.test(pn)) {
          ids.push(loc.pallet_id);
        }
      }
      for (const id of ids) {
        const r = await fetch(`${base}/api/pallets/unload/`, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
            "X-CSRFToken": token,
          },
          body: JSON.stringify({ pallet_id: id }),
        });
        if (!r.ok) {
          const body = await r.text();
          throw new Error(`unload pallet ${id} failed: ${r.status} ${body.slice(0, 120)}`);
        }
      }
      return ids.length;
    },
    { base: apiBase, patternSource }
  );
}