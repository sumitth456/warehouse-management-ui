# Warehouse Management UI

React + TypeScript frontend for the WMS assessment.

Repository (planned public name): **warehouse-management-ui**

Documentation: [DESIGN.md](./DESIGN.md) · [AI_USAGE.md](./AI_USAGE.md)

Related API: [warehouse-management-api](https://github.com/sumitth456/warehouse-management-api#readme)

| Item | URL |
|------|-----|
| UI (hosted) | https://warehouse-management-ui.pages.dev |
| API (hosted) | https://api-production-53517d6a.up.railway.app |
| GitHub UI | https://github.com/sumitth456/warehouse-management-ui |
| GitHub API | https://github.com/sumitth456/warehouse-management-api |
| Login | https://warehouse-management-ui.pages.dev/login |

## Prerequisites

- Node.js 18+
- Running API (`VITE_API_BASE_URL`, default `http://127.0.0.1:8000`)

## Installation

### Windows

```powershell
cd C:\WMS\warehouse-management-ui
npm install
npx playwright install chromium
copy .env.example .env
```

### Linux / macOS

```bash
npm install
cp .env.example .env
```

`npm install` runs `playwright install chromium` into `node_modules` (`PLAYWRIGHT_BROWSERS_PATH=0`).

Edit `.env`: set all six `EVAL_*` variables to the **same values** in both UI and API `.env` files, then run `seed_demo` on the API so SQLite demo users match.

**Demo account usernames** (passwords come from your local `EVAL_*` values only — never commit real passwords):

| Role | Username |
|------|----------|
| Admin | `demo_admin` |
| Auditor | `demo_auditor` |
| Technician | `demo_technician` |

Recommended local ports (single UI instance):

| Service | URL |
|---------|-----|
| API | `http://127.0.0.1:8000` |
| UI | `http://127.0.0.1:5173` |

Set `VITE_API_BASE_URL=http://127.0.0.1:8000`, `UI_BASE_URL` and `BASE_URL` to `http://127.0.0.1:5173`.

Avoid shell `EVAL_*` overrides before `npm test` — they take precedence over `.env` and cause login failures if they differ from the API database.

## Run locally

```bash
npm start
```

Uses `HOST` / `PORT` (default `127.0.0.1:5173`). If 5173 is busy, free that port or align `UI_BASE_URL` / `BASE_URL` with the port Vite actually uses.

### API (separate terminal)

See API `README.md` — `migrate`, `seed_demo`, `runserver 127.0.0.1:8000 --noreload`.

## API URL configuration

- Browser code uses **`VITE_API_BASE_URL`**.
- Vite also maps **`API_BASE_URL`** and **`REACT_APP_API_BASE_URL`** at dev/build time for evaluator-supplied values.

## Environment variables

| Variable | Purpose |
|----------|---------|
| `VITE_API_BASE_URL` | API origin in the browser |
| `API_BASE_URL` | Evaluator alias (mapped in `vite.config.ts`) |
| `UI_BASE_URL` / `BASE_URL` | Playwright base URL |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | JSON report path |
| `EVAL_*` | E2E login (required for `npm test`) |

## Tests

Prerequisites:

1. API listening on `http://127.0.0.1:8000` (`migrate` + `seed_demo` completed).
2. UI dev server on `http://127.0.0.1:5173` (matching `UI_BASE_URL` / `BASE_URL` in `.env`).
3. Matching `EVAL_*` in UI and API `.env` (no conflicting shell overrides).

```bash
npm test
```

Verified on 2026-11-30 (local): **17 passed**, **0 failed**, **0 skipped**, exit code **0**, ~21s. Full JSON report: `playwright-report/results.json` (respects `PLAYWRIGHT_JSON_OUTPUT_FILE`).

Load/unload E2E tests unload prior pallets matching `load-`, `dup-`, `unload-`, `occ-`, and `PLT-` prefixes before each test so a full warehouse from older runs does not block new loads.

- Chromium: project-local via `PLAYWRIGHT_BROWSERS_PATH=0`
- Does **not** start a competing web server (`webServer` unset)

**Test coverage gaps (not in suite):** logout, full backend permission matrix for every role, dedicated multi-browser stress scenarios beyond map refresh timing.

## Production build

```bash
npm run build
```

Deploy `dist/` to Cloudflare Pages (or similar). Set build env `VITE_API_BASE_URL` to the exact HTTPS API origin (no extra text or spaces).

## Deployment

- **UI:** Cloudflare Pages (`dist/`)
- **API:** Railway + PostgreSQL (see API `README.md`)

After UI deploy, set API `CORS_ALLOWED_ORIGINS` and trusted CSRF origins to the UI HTTPS origin. Cross-origin login requires the CSRF JSON token flow (`GET /api/auth/csrf/` returns `csrfToken` for `X-CSRFToken`).

## Known limitations

- Synthetic `OccupancySnapshot` history (see DESIGN.md).
- Cross-origin hosting needs `COOKIE_SAMESITE=None`, `Secure` cookies, correct CORS, and CSRF token in the CSRF endpoint JSON response.
- Some edge cases and extended scenarios may require further testing beyond the current verified test coverage.