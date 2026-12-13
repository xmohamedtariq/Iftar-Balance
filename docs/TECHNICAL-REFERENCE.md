# IftarBalance 3.2

**Good food. Better together.**

Food redistribution and community coordination for food providers, community kitchens, charities, mosques and volunteer networks. IftarBalance connects operational supply, requests and available transport, recommends constrained allocations, and records coordinator-approved assignments and handovers.

## Release 3.0: Community food intelligence

Seven integrated capabilities extend the same persistent full-stack workspace:

| Capability | Implementation | Boundary |
|---|---|---|
| Shortage signals | Constraint-derived gaps in remaining requests, supply and transport, with median historical demand/supply and observed ranges after at least three newly archived windows. | No fabricated history or trained predictive model. Historical summaries describe net recorded balances at close; edits and transfers affect them. No calibrated probability or push alert. |
| Disruption recovery | Report a lost volunteer, a batch reduction, demand surge, or closed/reopened zone corridor. The transaction releases scheduled reservations and calculates a new equity plan. | All scheduled trips are released for review; in-transit custody is preserved and explicitly requires reconciliation. No automatic dispatch. |
| Coverage by zone | Equity-aware bounded search compares sorted zone coverage, then feasible meal volume, priority and travel. It permits at most a 10% volume tradeoff versus the bounded volume reference. | A policy choice, not a guarantee of equity or global optimality. Zones are broad and fixed. |
| Community food grid | Owners reserve unassigned stock, share a private random one-time code, and a consenting partner confirms physical receipt. Atomic inventory transfer and audit trail. | No public organization directory or automated pickup. Codes must be shared privately. Sample partners are isolated to the same sample account. Resolve open offers before archiving. |
| Proof of impact | One-time random handover codes are hashed, expire after two hours, lock after eight failed attempts, and are consumed once upon confirmed delivery. Reports separate code-confirmed from coordinator-recorded meals. | Code-assisted evidence, not independent proof of recipient identity or food safety. A coordinator can issue a replacement; handover codes are optional for compatibility. |
| Scenario simulation | Scenario lab simulates a demand surge, loss of highest-capacity available volunteers, travel delays and supply reduction. Shows before/after coverage and unmet demand. | Deterministic, non-mutating, unreserved capacity only; delays capped at 120 minutes per zone leg. Not a measured real-world outcome. |
| Offline field drafts | PWA manifest, static-only service worker, opt-in offline field references, deduplicated dispatch drafts, explicit online review and WhatsApp public link sharing. | No offline delivery recording, background writes, private API caching, GPS or automatic messaging. Service worker requires HTTPS or localhost and one prior connected visit. |

The public site describes these operational capabilities without competition branding. The **Rescue intelligence**, **Scenario lab**, **Community food grid**, and **Field access** pages are available inside the workspace. Choose **Equity plan** in Distribution planning; review the zone coverage and approve before dispatch. The existing volume plan remains available.

### New code and data

- `src/intelligence.mjs`: transparent history analysis, equity search wrapper, scenario simulation.
- `src/resilience.mjs`: transactional incident management, partner inventory escrow, code-assisted handovers.
- `public/field.js`, `public/sw.js`, `public/offline.html`, `public/manifest.webmanifest`: scoped local drafts and static offline shell.
- Additive schema version 4: `incidents`, `closed_corridors`, `grid_offers`, `handover_proofs`, `operating_summaries`. Previous databases are retained; only new archive events produce history summaries. Historical archives before the upgrade are not silently backfilled.
- See `docs/RELEASE-3.md` for a step-by-step acceptance walkthrough and release limits.

## Start locally

Requirements: Node.js 22.13+ with `node:sqlite` (Node 24 LTS recommended). No npm packages, API keys or Python server are required.

```powershell
node --version
npm.cmd test
npm.cmd start
```

Open http://localhost:8000. On macOS/Linux, use `npm test` and `npm start`. Use `Ctrl+C` to stop. The site needs its Node server; a static file server will not run the API.

Choose **Try the delivery scenario** for an isolated fictional sample workspace, or **Create a workspace** for an empty organization workspace. The sample is explicitly labelled and cannot be represented as actual impact. Sign out and sign back in to access organization records. Sample sessions are temporary and do not have passwords. The database persists independently of browser storage.

## Operating workflow

1. Set the local operating date, planning clock, delivery cutoff and zone travel estimates. Times are manual local inputs, not a live clock or prayer-time service.
2. Add remaining meal batches with coordinator-attested handling windows, recipient organization requests, and available volunteers with carrying capacity.
3. Generate a recommended plan. The engine considers remaining quantities, time windows, travel estimates, request priority, and volunteer capacity.
4. Review and approve the plan. Server-side approval recalculates against the same revision and atomically reserves stock, demand and volunteer availability. No food is physically dispatched by the application.
5. Coordinate directly with volunteers, mark assignments dispatched, and record actual completed handovers. Confirmed handovers decrement balances exactly once. Cancel disrupted assignments and recalculate the available remainder. For an in-transit cancellation, reconcile inventory and re-verify handling before the batch can be reassigned.
6. Review recorded deliveries, cancellations, remaining requests, and historical operating windows. Download human-readable CSV reports.
7. Start a new operating window after all active assignments are resolved. Prior windows stay available in reports.

## Team accounts

- Owner: manage operations, invite members, open new operating windows.
- Coordinator: manage operational records, plans, dispatch and handovers.
- Viewer: read-only operational and reporting access.

Owners create an invitation in Settings and share the one-time 48-hour code privately with the intended recipient. Recipients select **Have an invitation?** on the sign-in page, supply the invited email and a password, and join the shared organization. Owners can change coordinator/viewer roles or remove members; removal revokes access to the organization. Members can change their password and invalidate their previous sessions. No email delivery, email ownership verification, self-service password recovery or MFA is implemented. Users with multiple memberships can switch workspaces in Settings.

## Architecture

```text
public/              Responsive public website and operations UI
  index.html         Accessible document shell and metadata
  styles.css         Design system and responsive layout
  app.js             UI, forms, navigation, and same-origin API client
  favicon.svg        Brand mark
src/
  server.mjs         HTTP API, sessions, validation, authorization, lifecycle
  database.mjs       SQLite schema, prepared statements, transactions
  engine.mjs         Deterministic constrained allocation engine
scripts/
  backup.mjs         Consistent SQLite backup
 tests/
  engine.test.mjs    Allocation invariants and edge cases
  api.test.mjs       Live HTTP, role, data, and persistence tests
  ui.test.mjs        Offline view-rendering smoke tests
```

Browser -> same-origin HTTP API -> domain validation and permissions -> allocation engine / SQLite. Operational records, memberships, sessions, assignments and audit events are stored on the server, not in LocalStorage. Opt-in offline field drafts keep only scoped opaque identifiers locally for up to 24 hours; no private API responses are cached. API calls are validated server-side; database changes use transactions and optimistic revision checks. The schema includes foreign keys, membership scopes, active-assignment uniqueness and indices.

### Database model

`users` -> `memberships` -> `workspaces`; `workspaces` -> `operations` -> `records`, `assignments`. `sessions` bind authenticated users to their selected organization. `invites` grant scoped access; `audit` records operational events. Assignments retain original names and quantities for reporting. Records linked to active assignments cannot be edited or removed. Soft-deleted records are excluded from current balances; historical assignment snapshots remain.

### Planning engine

Bounded beam search (adaptive width up to 160), with deterministic greedy alternatives including the first-feasible baseline, ranks feasible plans by planned meals, priority-weighted quantity, then travel duration and trip count. It explores full and selected partial loads, so it does not guarantee a global optimum. One provider, one recipient and one volunteer per trip, with one active assignment per volunteer. Current operating window capacity: 30 records per category. The three configurable travel zones are North, Central and South. Optional WGS 84 coordinates add a distance-based conservative estimate (1.5× straight-line distance at 25 km/h, never less than the configured zone estimate). This is not a verified road route. Loading and unloading use fixed allowances of five and three minutes. One trip per volunteer at a time; verify routes externally. Multi-stop dispatch and traffic-aware routing are not implemented.

### Security foundations

Scrypt-salted password hashes; random session tokens stored as SHA-256 hashes; HttpOnly, SameSite=Lax session cookies; request origin and custom-header checks for writes; same-origin API; prepared SQLite statements; scoped authorization for every organization resource; server-side validation, payload limits, basic in-memory rate limiting, output escaping, security headers, and a restrictive content security policy. Sessions expire after seven days. Invitations expire after 48 hours and cannot be reused. Revision conflicts require refreshing and re-reviewing the plan.

These measures are a foundation, not an independent security audit or production certification. A public production deployment still needs TLS, verified organization onboarding and email, password recovery, stronger abuse protection, retention/deletion policies, monitoring, encrypted backups, incident procedures and a professional security/privacy review. Avoid recording beneficiary identities or other sensitive personal information.

## Persistent storage and deployment

Default database: `.data/iftarbalance.sqlite` (WAL mode). This directory is ignored by Git. Set environment variables before launch:

| Variable | Default | Purpose |
|---|---|---|
| PORT | 8000 | HTTP port |
| HOST | 127.0.0.1 | Bind address (set 0.0.0.0 only for a controlled deployment) |
| DB_PATH | .data/iftarbalance.sqlite | Persistent database path |
| SECURE_COOKIES | 0 | Set to 1 for an HTTPS deployment |
| PUBLIC_ORIGIN | derived from scheme and Host | Set to the exact external HTTPS origin, without trailing slash |

Example PowerShell configuration for a local-only server:

```powershell
$env:HOST = '127.0.0.1'
npm.cmd start
```

Deploy the Node server to a service supporting a persistent disk, or build the included Dockerfile and attach a persistent volume. For Replit, the included `.replit` config is a starting point; verify that the selected deployment has persistent writable storage, and configure HTTPS cookies and the exact public origin. An ephemeral deployment filesystem can lose data. Do not publish real organization records until deployment and privacy controls have been validated. A static host alone is insufficient.

Backup while the server is running or stopped using the SQLite backup API:

```powershell
npm.cmd run backup
```

Backups default to `.data/backups/`. Copy them to access-controlled durable storage. Test restore procedures on a separate database before replacing live storage. Stop the server and retain a safety copy before any live restore. Do not commit databases, backups, or secrets.

## Verification and limits

Run `npm test`. Engine tests and live HTTP integration tests cover feasible plans, isolation, role restrictions, invite redemption, stale revisions, duplicate prevention, cancellation, verified handovers, reporting, archival and persistence after restart. Offline UI-render smoke tests cover major pages and escaping. The 3.0 release passed 53 automated Node tests, including API, engine, offline view rendering and localization. Browser end-to-end checks must still be completed on the target device; the build environment blocked localhost navigation (ERR_BLOCKED_BY_ADMINISTRATOR). No independent penetration test or field pilot has been performed.

Handling verification and handover confirmation are entered by a human coordinator; this is not food-safety certification, independent verification, GPS tracking, or automated messaging. Before real operation, validate the process with local organizations and food-safety authorities. The platform must not claim actual meals saved or people served based on sample records or planned assignments. The public website and core operational controls, including the new intelligence pages, support English and Arabic RTL; some dynamic messages, audit details, exports and organization-entered content may remain in English or their original language. Accessibility, full linguistic review, large-scale operation, verified road routing and food safety field validation remain necessary.

## Release 2.0 operational additions

- Organization member administration, self-service password change, session revocation, and a dedicated activity log.
- A review digest binds approval to the exact server recommendation and revision; refresh and review after conflicts.
- Geographic view with WGS 84 facility coordinates, straight-line estimated connections and external road directions. It polls server state every 15 seconds while open. No GPS tracking or automatic route/traffic feed. Street map tiles are opt-in and depend on connectivity and OpenStreetMap availability; use a suitable contracted provider or self-hosted tiles for sustained production traffic. When enabled, tiles disclose approximate map area and IP to the map provider. Only use approved facility locations; do not enter home locations.
- Partial handovers record the actual quantity, retain the originally planned quantity, and require confirmation that remaining meals were reconciled and returned. The affected batch must be re-verified; any other assignments relying on that batch must be reviewed.
- Historical impact chart and distinct recipient/volunteer, completion and ETA metrics. Report quantities are coordinator-recorded, not independently verified. The sample workspace is not real impact.
- Additive SQLite migrations preserve the old records, including version 1 databases. Back up the database before updating. New local default binds to loopback for safety. Docker and Replit configuration bind to all interfaces for deployment.

## Scope

IftarBalance is a food redistribution operations platform, not a complete charity ERP. Financial accounting, payment processing, beneficiary case management, donor finance/CRM, payroll, automatic push notifications, and compliance certification are outside this release. Do not use it as the sole operational control for food safety or emergency logistics.

See `docs/OPERATIONS.md` for deployment checks and `docs/DEMO.md` for a reproducible showcase walkthrough.


## Release 3.2 evaluation flow and aggregate export

See [RELEASE-3.2.md](RELEASE-3.2.md). `/demo` opens the sample; preview mode hides institutional registration. The guide follows actual assignments and operation-scoped incidents; its controls never bypass operational confirmations. `POST /api/sample/restart` requires an authenticated sample session and `{confirmed:true}`, creates a new isolated fictional workspace and leaves previous records intact. `GET /api/evidence.json?id=...` scopes the requested operating window to the current workspace, returns only aggregate counts and labels sample evidence fictional. Names, facility coordinates, recipient identifiers and private codes are omitted. No schema migration is added.
