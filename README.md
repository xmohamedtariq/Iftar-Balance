<div align="center">
  <img src="public/favicon.svg" alt="IftarBalance logo" width="84" />
  <h1>IftarBalance</h1>
  <p><strong>Humanitarian Food Intelligence Platform</strong></p>
  <p>Predict shortages. Prevent waste. Protect dignity.</p>
  <p>
    <img alt="Version 3.0" src="https://img.shields.io/badge/release-3.0-245c49?style=flat-square" />
    <img alt="Node.js 22.13+" src="https://img.shields.io/badge/Node.js-22.13%2B-339933?style=flat-square" />
    <img alt="SQLite" src="https://img.shields.io/badge/database-SQLite-003B57?style=flat-square" />
    <img alt="Arabic and English" src="https://img.shields.io/badge/languages-EN%20%7C%20AR-c6a66a?style=flat-square" />
  </p>
  <p><a href="#quick-start">Quick start</a> · <a href="#operational-intelligence">Capabilities</a> · <a href="#reproducible-evaluation">Evaluation</a> · <a href="docs/DEPLOYMENT.md">Deployment</a></p>
</div>

---

## The challenge

A kitchen may have meals left over while a nearby community center is running short. A volunteer may cancel minutes before a delivery cutoff. A conventional donation listing does not tell a coordinator which combination of available food, volunteers and delivery windows is feasible — or what to change when the situation deteriorates.

**IftarBalance is a decision-support and coordination platform for time-sensitive food redistribution.** It connects community kitchens, charities, mosques, food providers and volunteer networks, transforming their operational records into reviewable allocation plans, risk signals and accountable handovers. Originally focused on the urgency of iftar, its workflow is applicable to other community meal programs.

It is not a donation marketplace or a replacement for human judgment. The objective is to move from reactive coordination toward anticipatory, equitable and traceable operations.

## Operational intelligence

| Capability | What it does |
| --- | --- |
| **Predictive Hunger Prevention** | Identifies uncovered demand and transport constraints; summarizes observed historical supply and demand after three newly archived operating windows. |
| **Self-Healing Distribution Network** | Recommends revised allocations after volunteer loss, supply changes, demand surges and closed or reopened zone corridors. Preserves in-transit custody for reconciliation. |
| **Compassion Intelligence** | Compares zone-level coverage using an equity-aware bounded search, with an explicit volume tradeoff limit relative to the bounded volume reference. |
| **Community Food Grid** | Supports consent-based, code-mediated surplus transfers between organizations, with reserved inventory and transactional accounting. |
| **Proof of Impact** | Distinguishes planned meals, coordinator-recorded handovers and code-confirmed handovers; prevents code reuse and double counting. |
| **Humanitarian Digital Twin** | Simulates combined demand, supply, volunteer and travel disruptions without modifying live operational records. |
| **Zero-Barrier Access** | Offers a lightweight English/Arabic interface, RTL layout, opt-in offline field references and reviewable dispatch drafts. |

The platform also provides an organization workspace, role-based access, donor and request management, assignment tracking, optional geographic visualization, historical impact reports, CSV export and an audit trail.

## How it works

```mermaid
flowchart LR
    A[Meal providers] --> D[Operating window]
    B[Community requests] --> D
    C[Available volunteers] --> D
    D --> E[Feasible allocation search]
    E --> F[Coordinator review and approval]
    F --> G[Reserved assignments]
    G --> H[Dispatch and handover]
    H --> I[Impact and audit records]
    J[Disruption or shortage] --> K[Risk and rescue analysis]
    K --> E
    I --> L[Historical operating summaries]
    L --> K
```

1. Define the operating date, clock, cutoff and zone travel estimates.
2. Register available food, receiving organizations, time windows and volunteer capacity.
3. Generate a volume-oriented or equity-oriented plan; compare coverage and remaining demand.
4. Confirm real-world handling and transport conditions, then approve the plan. The server rechecks the revision and reserves resources transactionally.
5. Coordinate dispatch and record actual handover quantities; use optional one-time handover codes.
6. If disruption occurs, reconcile active trips, review revised recommendations and authorize the next plan.
7. Archive resolved operating windows and review impact and historical summaries.

## Reproducible evaluation

The included fictional sample scenario illustrates the difference between a sequential reference allocation and the constrained allocation engine. It is **not a field deployment or evidence of meals actually delivered**.

| Scenario | Planned meals | Demand | Coverage |
| --- | ---: | ---: | ---: |
| Sequential reference | 85 | 125 | 68% |
| IftarBalance volume plan | 125 | 125 | 100% |
| Combined disruption scenario | 90 | 150 | 60% |

The sample volume plan covers 40 more meals than its reference: a 32 percentage-point coverage improvement and a 47.1% relative increase in planned meals. The combined-disruption scenario applies a 20% demand increase, loss of one volunteer, a 10% supply reduction and a five-minute travel delay per zone leg. Results depend on the sample assumptions; the engine does not guarantee global optimality or the same gains in other networks.

Try the sample workspace, select **Distribution planning**, compare plans, and open **Scenario lab** to vary the disruption parameters. See the [walkthrough](docs/DEMO.md) and [release acceptance guide](docs/RELEASE-3.md).

### Engineering verification

This publication bundle passed **54 of 54 automated tests** on Node.js 22.16.0. The suite covers allocation feasibility, revision conflicts, authorization and tenant isolation, persistence, partner inventory transfers, evidence codes, scenario isolation, offline draft logic, rendered view templates and public-preview isolation. See the [test output](docs/verification/publication-tests.txt). A GitHub Actions workflow is provided for Node 22 and 24; remote CI status must be checked after pushing.

Browser/device acceptance, independent security assessment and real partner validation remain launch gates.

## Architecture

```mermaid
flowchart TB
    U[Public site and EN/AR workspace] --> A[Node.js HTTP API]
    F[Offline field draft shell] --> U
    A --> S[Sessions and authorization]
    S --> O[Operational workflow]
    O --> E[Allocation and equity engines]
    O --> R[Resilience, forecasts and simulation]
    O --> P[Partner escrow and handover evidence]
    O --> D[(SQLite)]
    R --> D
    P --> D
```

| Layer | Implementation |
| --- | --- |
| Interface | Semantic HTML, CSS, native JavaScript, SVG, Arabic/English localization |
| Service | Node.js native HTTP, JSON endpoints, explicit authorization |
| Data | `node:sqlite`, foreign keys, WAL for file-backed databases, transactions and additive migrations |
| Decision support | Bounded constraint search, zone coverage analysis, median-based historical summaries, deterministic simulation |
| Deployment | Native Node runtime, Dockerfile, Render public-preview Blueprint, GitHub Actions |

No paid AI service, external npm dependency or API key is required for the core functionality. Optional external map tiles and directions are subject to network availability and provider terms.

## Quick start

Requirements: Node.js **22.13+** (24 LTS recommended), npm and a browser.

```bash
npm ci
npm test
npm start
```

Open **http://127.0.0.1:8000**. On Windows, use `npm.cmd` if the PowerShell execution policy blocks `npm.ps1`.

Choose **Explore the platform** to open a private fictional sample workspace. Local institutional workspaces can be created separately for testing. Do not use Python's static HTTP server: the application requires its Node API.

### Public preview mode

The deployment Blueprint uses `DEMO_ONLY=1`, which forces an in-memory database, disables account registration, login and invitation acceptance, and provides isolated fictional sample workspaces. It displays an explicit warning not to enter personal or real operational information. Data is reset on restart. This mode is designed for public evaluation, not for institutional records.

The production-style configuration uses a separate persistent database, HTTPS and controlled access. See [deployment](docs/DEPLOYMENT.md) and [operations](docs/OPERATIONS.md) before handling real records.

## Repository structure

```text
IftarBalance/
├── public/                  # Public site, workspace, i18n and offline shell
├── src/
│   ├── server.mjs           # HTTP service, sessions and operational API
│   ├── database.mjs         # Schema, transactions and migrations
│   ├── engine.mjs           # Feasible meal allocations
│   ├── intelligence.mjs     # Equity, historical analysis and scenario simulation
│   └── resilience.mjs       # Incidents, partner inventory and handover evidence
├── tests/                   # Automated verification
├── scripts/                 # Database backup
├── docs/                    # Operations, evaluation and technical reference
├── .github/workflows/ci.yml  # Automated CI configuration
├── Dockerfile
├── render.yaml              # Free public preview configuration
└── package.json
```

## Trust, dignity and safety

- Separate organization workspaces and owner/coordinator/viewer roles; session tokens are hashed, passwords use Scrypt, and state changes enforce authorization and revision checks.
- No automatic dispatch. Coordinators remain responsible for physical operations, recipient readiness, safe handling and route verification.
- Report actual handover quantities separately from planned allocations; distinguish code-confirmed from manually recorded evidence.
- Use facility-level records and avoid collecting names or home locations of food recipients. Do not enter personal or operational information in the public preview.
- Optional maps are not GPS tracking or a live traffic/routing service. Time and zone estimates require coordinator verification.
- Forecasts are statistical summaries, not a calibrated ML model; their historical component requires recorded windows. Offline access is partial, and Arabic localization has remaining dynamic-message gaps.
- The platform has not yet undergone independent security, accessibility, food-safety or compliance certification. It is not a complete charity ERP or a sole control for emergency logistics.

## Social impact measurement

For a consenting partner pilot, measure planning time, feasible coverage, underserved-zone coverage, recovery after disruptions, completed handovers, rejected or reconciled deliveries and usable food redistributed. Compare equivalent operating windows and document assumptions. Publish aggregate, privacy-preserving evidence only; do not equate meals with unique people served or claim avoided waste without a verified counterfactual.

## Documentation

- [Deployment guide](docs/DEPLOYMENT.md) — public preview and durable pilot configuration
- [Operations and release gates](docs/OPERATIONS.md) — backups, safety, security and acceptance
- [Technical reference](docs/TECHNICAL-REFERENCE.md) — feature boundaries, schema and implementation details
- [Release 3.0 acceptance guide](docs/RELEASE-3.md) — scenario, grid, handover and offline tests
- [Demo walkthrough](docs/DEMO.md) — reproducible end-to-end presentation
- [Security reporting](SECURITY.md) — responsible disclosure

## Maintainer

**Mohammed Tariq** — AI Solutions Developer & Data Analytics.

IftarBalance is designed for collaboration with humanitarian organizations, community kitchens, mosques, food providers and volunteer coordinators interested in testing more resilient food redistribution. Field validation and partner feedback are welcome.

Source code is available for review. No open-source license has been selected for this publication bundle; reuse and redistribution rights are not granted by public repository visibility alone.

---

<div align="center"><strong>Every meal matters. Every minute counts.</strong></div>
