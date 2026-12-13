# Deploy IftarBalance

## Public access

- [Official website](https://iftar-balance.onrender.com/)
- [Interactive delivery scenario](https://iftar-balance.onrender.com/judge/) with the same engine as the workspace
- [Sample workspace](https://iftar-balance.onrender.com/demo) with temporary fictional records
- [Service health](https://iftar-balance.onrender.com/api/health)
- [Video walkthrough](https://youtu.be/Vj87RX0wTr4)

### Optional static walkthrough

The public Node service can sleep between visits. The GitHub Pages build runs the short scenario in the browser without waiting for the Node service. Opening the full workspace still requires Render. Set the repository variable `JUDGE_WORKSPACE_URL` to `https://iftar-balance.onrender.com/demo`. To publish the static walkthrough, enable `PUBLISH_LEGACY_PAGES` with value `true`, select GitHub Actions as the Pages source and run **Publish IftarBalance** on main. Confirm the link on the deployed page after publishing. Keep the Render website as the canonical address.

### Full workspace with accounts

Create a separate Render Web Service linked to `main`. Apply the workspace settings in section 3, including a persistent disk and `DEMO_ONLY=0`. Set the service health check to `/api/health`. Select **Auto-Deploy → Off** so Actions controls deployment requests, then configure the repository under **Settings → Secrets and variables → Actions**.

- Repository variable `RENDER_WORKSPACE_ENABLED` = `true`.
- Repository secret `RENDER_WORKSPACE_DEPLOY_HOOK` = deploy hook from this Render service.

Run **Publish IftarBalance** on `main`. The workflow requests the deploy after verification. Follow the deploy in Render and verify account creation, sign-in and data persistence on the service URL. Keep the deploy hook in the repository secret and exclude it from documentation and recordings.

## 1. Public evaluation (Render)

Create a new empty GitHub repository. Push only the publication bundle's source, docs, tests and configuration. Never commit `.data`, backup files, `.env`, credentials, private records or real database files. The included `.gitignore` is a safeguard, not a substitute for inspecting staged files.

At https://dashboard.render.com/, create a Blueprint from the repository and inspect the proposed plan before applying. `render.yaml` requests a free Node web service, `npm ci && npm test` for build, `npm start` for launch and `/api/health` for readiness. `NODE_VERSION=24.22.1`, `HOST=0.0.0.0`, `SECURE_COOKIES=1` and `DEMO_ONLY=1` are configured. Render supplies `PORT` and `RENDER_EXTERNAL_URL` automatically. Confirm the service name and actual URL in the dashboard. No billing action is automated by this repository.

Alternatively create a free Web Service manually with the same build/start commands and variables. Do not set a fixed `PORT` unless your host requires it. A free Render service can sleep after idle time and restart, so allow for a cold start. Preview mode deliberately uses SQLite in memory and blocks registration, login and invitation acceptance. It cannot preserve user data across restarts. Use fictional data only. This preview is not a real charity's system of record.

## 2. Verify the published URL

- `GET /api/health` returns `{ "ok": true, "service": "IftarBalance" }`.
- Open the site in a private browser tab; confirm HTTPS and the preview notice. Select Try the delivery scenario to open `/judge/`. Open `/demo` separately and check that the sample workspace loads without an email or password.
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
