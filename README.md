<div align="center">
  <a href="https://iftar-balance.onrender.com/"><img src="public/favicon.svg" width="68" alt="IftarBalance home"></a>
  <h1>IftarBalance</h1>
  <p><strong>Good food. Shared before iftar.</strong></p>
  <p>Plan meal deliveries, adapt when a volunteer cancels, and confirm what arrives before Maghrib.</p>
  <p>
    <a href="https://iftar-balance.onrender.com/"><strong>Website</strong></a> &nbsp; · &nbsp;
    <a href="https://iftar-balance.onrender.com/judge/"><strong>Try the delivery scenario</strong></a> &nbsp; · &nbsp;
    <a href="https://iftar-balance.onrender.com/demo"><strong>Open sample workspace</strong></a> &nbsp; · &nbsp;
    <a href="START-HERE-AR.md"><strong>دليل التشغيل بالعربية</strong></a>
  </p>
  <a href="https://youtu.be/Vj87RX0wTr4"><img src="https://i.ytimg.com/vi/Vj87RX0wTr4/maxresdefault.jpg" width="840" alt="One driver cancels. What now? Watch the IftarBalance product demo on YouTube."></a>
  <p><a href="https://youtu.be/Vj87RX0wTr4"><strong>Watch the product demo ↗</strong></a> &nbsp; 03:30 &nbsp; · &nbsp; Ramadan Global Buildathon 2026 &nbsp; / &nbsp; Social Good</p>
  <p><a href="#the-delivery-scenario">Scenario</a> &nbsp; / &nbsp; <a href="#inside-the-workspace">Workspace</a> &nbsp; / &nbsp; <a href="#run-locally">Quick start</a> &nbsp; / &nbsp; <a href="#engineering">Engineering</a> &nbsp; / &nbsp; <a href="#field-validation">Field validation</a></p>
</div>

## The delivery scenario

Three sites need **125 meals**. Three providers have **140**. Four volunteers are ready to drive. Then one calls to cancel. Can the shelter still get its share before sunset?

[Run the scenario](https://iftar-balance.onrender.com/judge/) in English or Arabic. No account required. All figures below come from fictional data.

### 01 &nbsp; Plan the first trips

Select **Calculate the plan**. The reference assigns the first feasible match in record order. IftarBalance searches for a combination of trips that covers more requests within the same capacity, handling windows and deadlines.

<img src="docs/coverage.svg" width="100%" alt="Initial fictional comparison. Sequential allocation plans 85 meals (68%). IftarBalance plans 125 (100%), covering 40 more meals.">

The reference is sensitive to record order. This comparison measures planned coverage in one example. It does not measure staff performance or establish a guaranteed improvement.

### 02 &nbsp; Change one decision

[Watch the cancellation at 01:15](https://youtu.be/Vj87RX0wTr4?t=75). Select **Volunteer A**, then **Report cancellation and replan**. [Replay with Volunteer D at 02:15](https://youtu.be/Vj87RX0wTr4?t=135). The food, requests and number of remaining volunteers stay the same.

| Volunteer unavailable | Meals planned | Meals uncovered | Shelter shortfall |
| :--- | ---: | ---: | ---: |
| A | 90 | 35 | 25 |
| B | 95 | 30 | 25 |
| C | 105 | 20 | 5 |
| D | 110 | 15 | 0 |

With A unavailable, the shelter accounts for **25 of the 35 missing meals**. With D unavailable, the plan covers the shelter in full. A coordinator can see where to ask for help first.

### 03 &nbsp; Confirm what arrived

In the Volunteer A run, choose **Approve and dispatch first trip**. The first 30 meals are now in transit. The handover count stays at zero until you select **Record first handover**.

| Simulated handover | Still scheduled | Uncovered | Total requested |
| :---: | :---: | :---: | :---: |
| **30** | **60** | **35** | **125** |

[Watch the handover at 01:50](https://youtu.be/Vj87RX0wTr4?t=110) · [Read the walkthrough](docs/DEMO.md)

## Inside the workspace

[Open the sample workspace](https://iftar-balance.onrender.com/demo) to explore a separate set of fictional records. Coordinators review recommendations, approve assignments and confirm handovers.

| English | العربية |
| :---: | :---: |
| [![Operations overview in English](docs/workspace-en.jpg)](docs/workspace-en.jpg) | [![نظرة عامة على العمليات باللغة العربية](docs/workspace-ar.jpg)](docs/workspace-ar.jpg) |

| Coordinator question | Where to look |
| --- | --- |
| What can we send before the cutoff? | **Distribution planning** compares meal volume and zone coverage. Approval reserves the selected resources. |
| Which sites need help? | **Rescue intelligence** shows coverage gaps. **Operations map** displays sites with coordinates. |
| What if supply falls or a route closes? | **Scenario lab** tests hypothetical changes. For an operational disruption, review revised trips while keeping food already in transit accounted for. |
| Can another organization help? | **Community food grid** supports private transfers between participating organizations. |
| What actually arrived? | **Deliveries** records full or partial handovers. The **Impact reports** page separates scheduled, in-transit and recorded quantities. |

**Try a stress test.** In [Scenario lab at 02:50](https://youtu.be/Vj87RX0wTr4?t=170), raise demand by 20%, remove one volunteer, add five minutes of travel per zone leg and reduce supply by 10%. The sample plan covers **90 of 150 meals**. The South zone has the lowest coverage at **30 of 66**. The simulation leaves operational records unchanged.

## Run locally

Use **Node.js 22.13+** with npm. Node.js 24 is recommended. The application uses built-in Node modules and SQLite. No external API key or paid service is required.

```bash
git clone https://github.com/xmohamedtariq/Iftar-Balance.git
cd Iftar-Balance
npm ci
npm test
DEMO_ONLY=1 npm start
```

<details>
<summary><strong>Windows PowerShell</strong></summary>

```powershell
git clone https://github.com/xmohamedtariq/Iftar-Balance.git
Set-Location Iftar-Balance
npm.cmd ci
npm.cmd test
$env:DEMO_ONLY = '1'
npm.cmd start
```

For an existing installation, follow the [Arabic update guide](START-HERE-AR.md).

</details>

Open the [local delivery scenario](http://127.0.0.1:8000/judge/) or [local sample workspace](http://127.0.0.1:8000/demo).

> [!IMPORTANT]
> Use fictional data in the public preview. With `DEMO_ONLY=1`, accounts are disabled and the in-memory database resets on restart. For local account testing, start a fresh terminal with `DEMO_ONLY` unset and run `npm start`. Read the [deployment guide](docs/DEPLOYMENT.md) before working with real records.

## Engineering

**Release 3.2** &nbsp; · &nbsp; [Automated checks](https://github.com/xmohamedtariq/Iftar-Balance/actions/workflows/ci.yml) &nbsp; · &nbsp; [Technical reference](docs/TECHNICAL-REFERENCE.md) &nbsp; · &nbsp; [Security](SECURITY.md)

The browser walkthrough and the operational workspace share the same allocation engine. The walkthrough runs in the browser. The full workspace requires the Node.js server.

| Layer | Responsibility |
| --- | --- |
| Browser | Native JavaScript, HTML and CSS, Arabic right-to-left layouts, and optional offline dispatch drafts for review. |
| Planning | Bounded constraint search considers quantities, volunteer capacity, priorities, handling windows, travel estimates and deadlines. |
| API | Same-origin requests, owner / coordinator / viewer permissions, input validation, revision checks and rate limits. |
| Storage | SQLite transactions, foreign keys, additive migrations and write-ahead logging for file-backed databases. |
| Evidence | CSV reports and authenticated aggregate JSON via `/api/evidence.json`. Sample exports carry the `fictional_sample` label. |

**Verification.** All 66 automated tests passed locally on Node.js 24.24.0. The suite covers allocation, access boundaries, revision conflicts, partial deliveries, persistence, partner transfers and evidence privacy. [CI](.github/workflows/ci.yml) runs on Node.js 22 and 24. The local browser walkthrough also exercised all four volunteer cancellations, dispatch, handover, scenario simulation and the language switch.

<details>
<summary><strong>Operating limits and assumptions</strong></summary>

- Three service zones, up to 30 records per category per operating window, and one trip per volunteer in each plan. Each trip connects one provider to one recipient.
- The search is bounded and cannot guarantee a global optimum. Coordinators enter timing and travel estimates. Live GPS, traffic and automatic prayer times are outside the current scope.
- Historical summaries use medians and ranges after at least three archived windows. Scenario results are hypothetical.
- Offline drafts require review before submission. Some server errors, audit entries, sample names and exports remain in English.

</details>

## Field validation

The next milestone is a controlled pilot with a community organization. The demo establishes how the software behaves with sample inputs. Real deliveries, avoided waste and people served require separate evidence.

Compare similar operating windows and record time to plan, coverage by zone, recovery time after cancellations and confirmed handovers. Keep usability observations separate from delivery records. A handover code alone cannot verify recipient identity or food safety.

[Partner protocol](docs/PILOT-VALIDATION.md) · [Observation sheet](docs/pilot-observations.csv) · [Operations](docs/OPERATIONS.md) · [Deployment](docs/DEPLOYMENT.md) · [Release notes](docs/RELEASE-3.2.md)

---

<div align="center">
  <strong>Mohammed Tariq</strong> &nbsp; · &nbsp; AI Solutions Developer<br>
  <a href="https://mohammed-tariq-portfolio.netlify.app/">Portfolio</a> &nbsp; · &nbsp; <a href="https://github.com/xmohamedtariq">GitHub</a> &nbsp; · &nbsp; <a href="https://www.linkedin.com/in/mohammed-tariq-3a1a0824a/">LinkedIn</a>
</div>

<sub>Source available for review. This repository does not currently include an open-source license.</sub>
