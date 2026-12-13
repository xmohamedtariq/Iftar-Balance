# IftarBalance 3.2 — focused evaluation release

## Changes

- The public preview has a working primary scenario entry and no unusable signup/login calls to action. `/demo` opens the sample directly; an expired `/app` session returns to the landing page in preview mode.
- A four-step guide derives its position from current assignments and operation-scoped incidents. It keeps explicit review/approval/dispatch/handover confirmations and does not mark deliveries by clicking a tutorial control.
- The landing page focuses on planning, disruption recovery and accountable handover. The starting example and in-workspace comparison label their baseline, inputs and fictional nature.
- Shortage signals, coverage by zone and operations map replace overstated labels. Expandable scope explains three zones, capacity limits, manual time estimates and model boundaries.
- Authenticated aggregate JSON export excludes identifying records and private codes, counts actual handover quantities and marks sample/live evidence honestly. Original CSV remains separate.
- Sample restart is sample-only, rate-limited and explicitly confirmed; it creates another isolated fixture without deleting the old workspace or organization records.
- A bilingual pilot worksheet, blank observation CSV, timed demo script, submission copy, Arabic startup instructions and Windows update helper are included.
- New static copy is translated into Arabic. Existing dynamic server/audit translation gaps remain disclosed.
- No new npm dependency, schema migration, external API or secret is introduced.

## Final verification

The original release log records 62 tests. The current suite includes the delivery scenario and workspace-link tests. A clean local install on Node.js 24.24.0 passed **66 of 66**. Use `npm ci` and `npm test` to reproduce. The CI configuration also targets Node 22.

| Check | Scope | Result |
| --- | --- | --- |
| Header layout | English and Arabic at 16 widths from 320 to 1360 CSS pixels | No document-level horizontal overflow after the fix |
| Short scenario | Local Chromium, 320, 360, 390, 768 and 1360 px | All four withdrawals, first dispatch, handover and Arabic replay passed |
| Full sample workspace | Local Chromium at 360 and 1360 px | Plan, approval, disruption, new approval, dispatch, handover, aggregate JSON download and fresh sample passed |
| Public preview before the layout patch | Render in fresh Chromium contexts at 390 and 1360 px | Short scenario, language switch and sample plan calculation passed |
| Published film | [YouTube](https://youtu.be/Vj87RX0wTr4) | 3 minutes 30 seconds |

The short scenario uses fixed inputs. The editable workspace allows different assignment choices. The aggregate download identified the records as fictional and the handover as coordinator-recorded.

Browser viewport tests do not establish physical device or Safari compatibility. The earlier [acceptance record](verification/acceptance.txt) describes a different environment. Windows update automation, independent usability feedback, durable cloud accounts and field outcomes remain unverified.

## Evaluation

Use the [walkthrough](DEMO.md) and [submission summary](submission/SUBMISSION.md). Keep the submitted version unchanged through judging under the [event rules](https://build.launchgood.com/faq).

## Existing installations

Back up before replacement. The update helper preserves `.git`, `.data`, environment files and unrelated files; it snapshots overwritten source and uses SQLite's backup API if an existing database is found. It does not remove old sample data, make Git changes or publish. Stop the old server before running. No earlier schema fields are removed.
