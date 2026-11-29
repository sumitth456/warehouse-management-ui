# Design — Warehouse Management System

## Assessment interpretation

Deliver a full-stack WMS: 5×5 grid (A1 transfer + 24 storage), role-based access, load/unload with audit trail, shuttle readout, auditor analytics, and admin user management — enforced on the **backend**, not UI alone.

## Architecture

```
Browser (React) ──session/CSRF──► Django REST API ──► SQLite (local) / Postgres (prod)
```

Apps: `accounts` (auth, users), `warehouse` (locations, pallets, shuttle, operations), `dashboard` (summary + synthetic history).

## Data model

- `WarehouseLocation`: unique `code` (A1–E5), `is_transfer_point` only on A1
- `Pallet`: unique `pallet_number` and `barcode`; optional `OneToOne` to location while active
- `StockOperation`: LOAD/UNLOAD audit rows
- `Shuttle`: seeded demo fleet
- `OccupancySnapshot`: fixed 7-day synthetic EOD counts (see `seed_demo`)

## Authentication & authorization

- Django session authentication; `GET /api/auth/csrf/` sets CSRF cookie and returns **`csrfToken` in JSON** so a SPA on another origin can send `X-CSRFToken` without reading the API cookie from `document.cookie`
- Token is refreshed in the client after login/logout (Django may rotate CSRF with the session)
- Custom `User.role`: ADMIN | AUDITOR | TECHNICIAN
- DRF permission classes: `IsAdmin`, `IsAdminOrAuditor`, `IsAdminOrTechnician`
- Frontend `RoleGuard` mirrors routes; API remains source of truth

## Warehouse behaviour

- Map API returns all 25 cells + occupancy stats (24 storage slots for percentages)
- Polling interval: 4s (≤ 5s requirement)
- A1 styled as transfer; storage cells green/red with text labels

## Load / unload

Transactional `load_pallet` / `unload_pallet` in `warehouse/services.py`:

- Validates unique pallet/barcode, positive quantity, non-A1 empty destination
- Unload clears `location`, sets `is_active=False`, keeps history on `Pallet`

## Historical chart

`OccupancySnapshot` seeded with reproducible integers `[6,8,10,9,12,11,7]` for the last 7 calendar days. Documented in API response `note` as **not** operational replay.

## Trade-offs

- Session cookies vs JWT: simpler Django defaults for take-home; requires CORS credentials
- Deactivate vs delete users: PATCH `is_active` / soft delete via admin API
- No WebSockets: polling meets update SLA with less infrastructure