# IftarBalance 3.0 — acceptance walkthrough

## Start safely

Use Node 22.13+ (24 LTS recommended); stop every old static/Python or Node server. Back up the existing database (`npm.cmd run backup` on Windows), preserve `.data`, `.git` and deployment secrets, copy the release over the source directory, and run `npm.cmd test`. Start on localhost using `$env:HOST='127.0.0.1'; $env:PORT='8001'; npm.cmd start`. Open `http://127.0.0.1:8001/`. Confirm `/api/health` returns JSON, not a file directory. The archive contains source only, not any private data.

## Product acceptance (isolated sample workspace)

1. Open **Explore the platform**. Confirm the sample banner, 140 available meals, 125 requested meals and 4 volunteers. Select **Rescue intelligence**. Inspect remaining demand, verified supply, feasible coverage and zones. A new workspace must disclose insufficient history; no invented numbers.
2. Go to **Scenario lab**. Run a stress test with demand +20%, one unavailable volunteer, 5 minutes travel delay and supply -10%. Inspect before/after numbers. Go back to Overview and verify the operational balances did not change.
3. Go to **Community food grid**. Select **Prepare sample partner**. Create a partner offer of 5 meals from Al Noor Mosque; confirm reservation and copy the private code. Switch to Sample Partner Kitchen. Select Receive partner offer, paste the code and confirm sample receipt. Check the new 5-meal supply record. A repeated code must fail. Switch back to Community Network. The 5 transferred meals are not recorded as beneficiary deliveries.
4. Go to **Distribution planning**, select **Equity plan**, inspect coverage and volume tradeoff, then review and approve. Check that the assignments are only scheduled, not delivered.
5. Go to **Field access**. Prepare offline access on a trusted device. Wait for service worker installation, disconnect from the network, and reload `/app`. The offline screen should display only prepared assignment references. Queue one draft. Reconnect and review the draft before confirming dispatch; verify exactly one status transition. (If local browser networking is not interrupted by Wi-Fi toggling, use developer tools' offline emulation.)
6. In **Deliveries**, issue a one-time handover code for an in-transit trip. Copy it privately and confirm sample handover using the code. Verify invalid or repeated codes do not record a second delivery. Inspect **Impact reports**: code-confirmed and coordinator-recorded counts are separate, and transfers are not counted as handovers.
7. In **Rescue intelligence**, report an unavailable volunteer or closed zone corridor. Confirm the release of scheduled reservations, inspect the new equity plan, and review any in-transit assignments manually. The recommendation must not auto-dispatch.
8. Switch to Arabic, inspect RTL navigation and the new pages, and test a mobile viewport. Some dynamic messages, audit events, sample names and CSV data remain English. Confirm the map and all existing workflows.
9. For history testing, create a separate real-mode test workspace using fictional input, archive three nonempty windows, and check that the median and observed ranges appear. Do not present these fictional records as actual impact.

## Engineering checks

`npm test` covers the original allocation/API/UI checks plus equity under scarcity, current and archived history, non-mutating simulation, incident release and custody, corridor exclusions, hash-only codes, replay rejection, grid inventory conservation, sample/live isolation, offline storage scoping, UI view rendering and API cache protection. The 3.0 run passed 53/53 Node tests. Node v22.16.0 was used. The browser end-to-end attempt was blocked by the environment's Chromium policy (`ERR_BLOCKED_BY_ADMINISTRATOR`), so browser and visual acceptance are not certified. Verify locally before deploying.

## Deployment and operational limits

This is a pilot-ready candidate, not certified production software. Use HTTPS, a persistent database, verified organization onboarding, tested backups, food-safety guidance, operator training, access reviews, monitoring, and a manual fallback. Current limits: 30 records per category per window, one active assignment per volunteer, estimated zone/geodesic travel, and no live GPS or verified road-routing engine. There is no independently validated ML model, recipient identity attestation, automatic push notification, comprehensive offline database, or independent penetration test. The three-zone equity policy may not match every institution's ethical allocation policy; coordinators must review it. Sample results are fictional.

A separate upgrade smoke test initialized a sample workspace with the previous 2.0 server, restarted the new 3.0 server against the same database, checked the same operation and records, reused the existing session, verified the 125-meal recommendation, and confirmed schema version 4 and SQLite integrity. PASS.
