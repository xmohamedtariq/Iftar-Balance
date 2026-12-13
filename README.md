<div align="center">
  <img src="public/favicon.svg" alt="IftarBalance logo" width="84" />
  <h1>IftarBalance</h1>
  <p><strong>Coordinate surplus iftar meals before Maghrib.</strong></p>
  <p>Plan. Adapt. Confirm.</p>
  <p>Release 3.2 · Arabic / English · Node.js · SQLite</p>
  <p><a href="https://iftarbalance-workspace.llm4yemen-7999.chatgpt.site/"><strong>Official website</strong></a> &middot; <a href="https://iftarbalance-workspace.llm4yemen-7999.chatgpt.site/app">Workspace</a> &middot; <a href="#try-it">Run locally</a> · <a href="#a-reproducible-example">Example</a> · <a href="docs/DEMO.md">Walkthrough</a> · <a href="docs/PILOT-VALIDATION.md">Partner validation</a></p>
</div>

## The problem and the user

A community kitchen has surplus meals. A nearby mosque or shelter is short. A volunteer cancels minutes before the delivery cutoff. A coordinator needs to decide what can still be moved safely, with the available people, quantities and time.

**IftarBalance supports charity and mosque-network coordinators through one operational flow:** build a feasible plan, review changes when something goes wrong, and record the actual handover. Its purpose is timely redistribution with accountable human decisions.

## Three core outcomes

| Outcome | Working behavior |
| --- | --- |
| **Plan within constraints** | Compare allocations using quantities, verified handling windows, deadlines, priority, estimated travel and volunteer capacity. An optional equity policy considers zone coverage. Approval reserves resources transactionally. |
| **Recover from disruption** | Report volunteer loss, reduced supply, increased demand or a closed zone corridor. Scheduled reservations are released for review, and a revised recommendation is calculated. In-transit food remains in custody for reconciliation. |
| **Record the handover** | Dispatch an approved assignment and record the actual delivered quantity. Optional one-time codes add code-assisted evidence. Reports distinguish scheduled, in-transit, code-confirmed and coordinator-recorded quantities. |

The same workspace also provides private partner stock transfers, historical operating-window summaries, hypothetical stress tests, an optional geographic view, role-based team access and opt-in offline dispatch drafts. These support the core workflow; they are not evidence of a field deployment.

## Try it

Requirements: Node.js **22.13+**; Node 24 recommended. No external npm dependency, paid AI API or API key is required.

```bash
npm ci
npm test
DEMO_ONLY=1 npm start
```

On Windows PowerShell:

```powershell
npm.cmd ci
npm.cmd test
$env:DEMO_ONLY = '1'
npm.cmd start
```

Open **http://127.0.0.1:8000/demo**. The primary website button opens the same isolated fictional sample without an email or password. The guided panel follows actual records in the current operating window. It does not auto-approve, auto-dispatch or invent delivery events. Start fresh sample opens another isolated sample only after explicit confirmation.

In public-preview mode, registration/login are disabled, the database is in memory, and records reset on server restart. Enter fictional information only. In non-preview local testing, `npm start` uses a persistent database and permits organization accounts; real pilots require the separate deployment controls in [DEPLOYMENT.md](docs/DEPLOYMENT.md).

For an existing installation, read [START-HERE-AR.md](START-HERE-AR.md). The Windows update helper creates a sibling source backup, backs up an existing database, copies only release files and runs verification. It does not delete data, push Git commits or deploy. Stop the old server and review changes first.

### Interactive judging demo

Visit the [official IftarBalance website](https://iftarbalance-workspace.llm4yemen-7999.chatgpt.site/) and open its delivery scenario in Arabic or English. The [full workspace](https://iftarbalance-workspace.llm4yemen-7999.chatgpt.site/app) is available from the same service. Verify hosted access and persistence before using real operational data. The same walkthrough runs locally at `http://127.0.0.1:8000/judge/`. Choose a volunteer to withdraw, review the remaining need by receiving site, and record the first simulated handover. The walkthrough runs in the browser on the same allocation engine as the operations workspace and uses fixed fictional inputs. The full sample workspace is available at `/demo`.

## A reproducible example

The built-in fictional scenario contains 140 available meals, demand for 125 meals and four volunteers.

| Approach | Planned meals | Demand | Request coverage |
| --- | ---: | ---: | ---: |
| Sequential first-feasible reference | 85 | 125 | 68% |
| IftarBalance volume plan | 125 | 125 | 100% |
| Combined hypothetical disruption | 90 | 150 | 60% |

The volume plan covers **40 more planned meals**, or **32 percentage points** of request coverage, than this reference under the same initial inputs. The reference chooses the first feasible match in record order. It is intentionally simple and order-dependent, not measured manual performance or a benchmark against existing services. The bounded search does not guarantee a global optimum or equivalent gains in other networks.

The stress case combines +20% demand, loss of one highest-capacity volunteer, -10% supply and five additional travel minutes per zone leg. It does not mutate operating records.

**None of these numbers represent real meals delivered, food waste avoided or unique people served.** Live planning comparisons always use the current unreserved records, so they change after edits, reservations and handovers.

## Evidence and field validation

The impact report exports aggregate JSON through the authenticated `/api/evidence.json` endpoint. It contains no names, coordinates or handover codes. It separates actual recorded handovers from scheduled and in-transit meals, labels sample exports `fictional_sample`, and never claims independent verification. CSV operational reports remain available separately.

Code confirmation supports accountability; it does not independently prove recipient identity, food safety or impact. Meals do not equal unique beneficiaries. Avoided waste needs a verified counterfactual.

**No real partner validation or field deployment is established by this bundle.** A bilingual consent and task-observation worksheet is available in the application and [docs/PILOT-VALIDATION.md](docs/PILOT-VALIDATION.md). The [observation CSV](docs/pilot-observations.csv) is deliberately blank. Record only what an actual consenting participant does. A usability session with fictional data must be reported separately from real food redistribution.

For a controlled partner pilot, compare similar operating windows and measure planning time, feasible coverage, zone coverage, recovery after disruptions and completed handovers. Document assumptions, assistance and sample size.

## Verification

The release passes **62 automated tests** on Node.js 24.24.0. They cover allocation constraints, authorization and tenant isolation, revision conflicts, partial handovers, persistence, code replay protection, partner inventory conservation, offline draft scoping, aggregate evidence privacy, sample-only restart, localization and the guided action/view flow against a real HTTP server. See [release test output](docs/verification/release-3.2-tests.txt).

The UI/action flow test uses a DOM stub; it is **not** a real browser/device test. A local browser binary was unavailable and its download was denied by the environment. Desktop/mobile visual acceptance and the complete public-host path remain required before submission. The PowerShell helper has been reviewed but could not be executed on this Linux host. CI is configured for Node 22 and 24; check remote results after pushing.

## Scope and current limits

- Three service zones and at most 30 records per category per operating window.
- One provider, recipient and volunteer per trip; one trip per volunteer in each plan. No multi-stop route optimizer.
- Coordinator-entered time and travel estimates, optional facility coordinates, and external directions for route checking. No live GPS, traffic feed or automatic prayer-time feed.
- Historical medians and observed ranges after at least three archived recorded windows. No trained or calibrated forecasting model.
- Offline support covers prepared references and reviewable dispatch drafts, not a full offline operating database or automatic background delivery writes.
- Arabic/RTL core and release 3.2 copy are translated; some dynamic server errors, audit text, sample names and exports remain English.

## Architecture and access

Native JavaScript/HTML/CSS → same-origin Node HTTP API → explicit authorization and revision checks → SQLite / bounded constraint search.

SQLite uses foreign keys, transactions, WAL for file-backed storage and additive migrations. Release 3.2 adds no database schema migration. Owners manage membership, coordinators operate the workflow and viewers have read-only access. Passwords use Scrypt; session tokens and private codes are hashed. State-changing requests enforce same-origin checks, a custom request header, input validation and rate limits.

These are engineering foundations, not independent security or food-safety certification. Controlled pilots need HTTPS, durable storage, verified onboarding, backups, monitoring, retention policy, operator training and manual fallback. See [OPERATIONS.md](docs/OPERATIONS.md) and [SECURITY.md](SECURITY.md).

## Delivery and documentation

| File | Purpose |
| --- | --- |
| [START-HERE-AR.md](START-HERE-AR.md) | Arabic launch and update instructions |
| [docs/DEMO.md](docs/DEMO.md) | 3:55 English/Arabic demo story |
| [docs/submission/SUBMISSION.md](docs/submission/SUBMISSION.md) | Submission copy and unfilled live/video fields |
| [docs/PILOT-VALIDATION.md](docs/PILOT-VALIDATION.md) | Consented partner usability/impact protocol |
| [docs/RELEASE-3.2.md](docs/RELEASE-3.2.md) | Changes, verification and remaining gates |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Public preview and separate controlled pilot |
| [docs/TECHNICAL-REFERENCE.md](docs/TECHNICAL-REFERENCE.md) | Detailed operational behavior and limits |

The project needs its Node server; GitHub Pages or a static Python server alone cannot run the API. A public-preview Render Blueprint, Dockerfile and Replit configuration are included. This bundle does not publish a service or submit an entry automatically.

## Maintainer and reuse

**Mohammed Tariq — AI Solutions Developer & Data Analytics.**

Source is available for review. No open-source license has been selected for this bundle; public repository visibility alone does not grant reuse and redistribution rights.
