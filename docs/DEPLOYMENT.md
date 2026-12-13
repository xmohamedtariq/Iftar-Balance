# Deploy IftarBalance

## 1. Public evaluation (Render)

Create a new empty GitHub repository. Push only the publication bundle's source, docs, tests and configuration. Never commit `.data`, backup files, `.env`, credentials, private records or real database files. The included `.gitignore` is a safeguard, not a substitute for inspecting staged files.

At https://dashboard.render.com/, create a Blueprint from the repository and inspect the proposed plan before applying. `render.yaml` requests a free Node web service, `npm ci && npm test` for build, `npm start` for launch and `/api/health` for readiness. `NODE_VERSION=24.22.1`, `HOST=0.0.0.0`, `SECURE_COOKIES=1` and `DEMO_ONLY=1` are configured. Render supplies `PORT` and `RENDER_EXTERNAL_URL` automatically. Confirm the service name and actual URL in the dashboard. No billing action is automated by this repository.

Alternatively create a free Web Service manually with the same build/start commands and variables. Do not set a fixed `PORT` unless your host requires it. A free Render service can sleep after idle time and restart, so allow for a cold start. Preview mode deliberately uses SQLite in memory and blocks registration, login and invitation acceptance. It cannot preserve user data across restarts. Use fictional data only. This preview is not a real charity's system of record.

## 2. Verify the published URL

- `GET /api/health` returns `{ "ok": true, "service": "IftarBalance" }`.
- Open the site in a private browser tab; confirm HTTPS and the preview notice. Select Try the delivery scenario (or open `/demo`). The sample workspace should be created without an email or password.
- Verify planning, equity coverage, disruption simulation, incident review, handover, report and sample partner transfer. Switch language and check a mobile viewport.
- Open another private browser session; verify its sample records are isolated.
- Confirm the live URL and code URL in the README and GitHub About section. Do not publish a fictitious URL. Check the CI result and record the demo video only after validating the hosted application.

## 3. Durable, controlled pilot (separate paid service)

Do not put real records into the public-preview service. A pilot requires a separate controlled-access service and durable storage. On Render, select an eligible paid web service and add a persistent disk (for example mount `/var/data`). Use one application instance with SQLite; do not share its file across independent replicas. Set `DB_PATH=/var/data/iftarbalance.sqlite`, `DEMO_ONLY=0`, `SECURE_COOKIES=1`, `HOST=0.0.0.0`, and `PUBLIC_ORIGIN` to the exact HTTPS origin (especially for custom domains). Use a controlled access gateway and verified onboarding; the current non-preview signup flow does not verify email or organization identity. Do not expose it to real users until that and the remaining operational gates are addressed.

Before accepting real data: validate permissions, test backup/restore on an independent instance, establish monitoring, retention, incident response, partner consent, food handling guidance and manual fallback. Follow [OPERATIONS.md](OPERATIONS.md). Do not treat paid hosting as certification of production readiness.

## Official references

- https://render.com/docs/blueprint-spec
- https://render.com/docs/free
- https://render.com/docs/disks
- https://render.com/docs/environment-variables
- https://render.com/docs/node-version
