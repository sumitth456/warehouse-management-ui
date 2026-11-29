# Warehouse Management UI

React + TypeScript frontend for the WMS assessment.

Repository (planned public name): **warehouse-management-ui**

Documentation: [DESIGN.md](./DESIGN.md) · [AI_USAGE.md](./AI_USAGE.md)

Related API: **warehouse-management-api**

| Item | URL |
|------|-----|
| UI (hosted) | _TBD after deployment_ |
| API (hosted) | _TBD after deployment_ |
| GitHub UI | _TBD_ |
| GitHub API | _TBD_ |

## Prerequisites

- Node.js 18+
- Running API (`VITE_API_BASE_URL`, default `http://127.0.0.1:8000`)

## Installation

### Windows

```powershell
npm install
copy .env.example .env
```

### Linux / macOS

```bash
npm install
cp .env.example .env
```

`npm install` runs `playwright install chromium` into `node_modules` (`PLAYWRIGHT_BROWSERS_PATH=0`).

Edit `.env`: set all six `EVAL_*` variables to the **same values** as the API `.env`, then run `seed_demo` on the API.

## Run locally

```bash
npm start
```

Uses `HOST` / `PORT` (default `127.0.0.1:5173`).

### API (separate terminal)

See API `README.md` — `migrate`, `seed_demo`, `runserver 127.0.0.1:8000 --noreload`.

## API URL configuration

- Browser code uses **`VITE_API_BASE_URL`**.
- Vite also maps **`API_BASE_URL`** at dev/build time for evaluators who only set that variable.

## Environment variables

| Variable | Purpose |
|----------|---------|
| `VITE_API_BASE_URL` | API origin in the browser |
| `API_BASE_URL` | Evaluator alias (mapped in `vite.config.ts`) |
| `UI_BASE_URL` / `BASE_URL` | Playwright base URL |
| `PLAYWRIGHT_JSON_OUTPUT_FILE` | JSON report path |
| `EVAL_*` | E2E login (required for `npm test`) |

## Tests

With API + UI running and `.env` configured:

```bash
npm test
```

- Chromium: project-local via `PLAYWRIGHT_BROWSERS_PATH=0`
- JSON report: `playwright-report/results.json` unless overridden
- Does **not** start a competing web server (`webServer` unset)

## Production build

```bash
npm run build
```

Deploy `dist/` to Netlify, Cloudflare Pages, etc. Set build env `VITE_API_BASE_URL=https://your-api.onrender.com`.

## Deployment

- **UI:** static host of `dist/`
- **API:** Render + PostgreSQL (`render.yaml`)

After UI deploy, set API `CORS_ALLOWED_ORIGINS` to the UI HTTPS origin.

## Known limitations

- Synthetic `OccupancySnapshot` history (see DESIGN.md).
- Session + CSRF cookies require aligned CORS for cross-origin hosting.