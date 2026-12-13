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

## Validation

Run `npm ci` and `npm test`. The committed release log contains 62/62 passing tests on Node 24.24.0. New checks cover aggregate privacy and partial quantities, export isolation, sample-only reset, direct entry assets, preview call-to-action availability, new translations and the real HTTP guided flow through plan → approve → incident → reapprove → dispatch → code-confirmed handover → export → fresh sample.

The guided flow uses actual UI functions with a DOM stub plus a real Node HTTP server. It is not a browser interaction test. A local Chromium executable was absent and the official download returned HTTP 403, so no browser/device screenshots or visual acceptance are claimed. The PowerShell helper could not run on this Linux environment; review it and test locally before relying on it. Remote Node 22/24 CI is configured, not claimed to have passed.

## Before public submission

1. Deploy the actual Node app with the included public-preview settings and verify `/api/health`.
2. Open `/demo` in a private browser and complete the full path without developer tools or a pre-existing session. Repeat at a mobile viewport and in Arabic. Verify no horizontal clipping, keyboard access, dialogs and actual download behavior.
3. Test sample restart, another isolated session and a simulated cold start. Do not use real data in the preview.
4. Record the under-four-minute video using `docs/DEMO.md` and fill in real app/video URLs in the submission form.
5. Run an observed, consented coordinator session using the worksheet if feasible. Keep the result explicitly separate from field redistribution. Until it happens, state that validation is pending.
6. Preserve the submitted build and follow organizer freeze rules.

## Existing installations

Back up before replacement. The update helper preserves `.git`, `.data`, environment files and unrelated files; it snapshots overwritten source and uses SQLite's backup API if an existing database is found. It does not remove old sample data, make Git changes or publish. Stop the old server before running. No earlier schema fields are removed.

## Outstanding evidence

The source changes address usability, clarity and measurable workflow evidence. They cannot establish a real partner, testimonial, delivered meal, live host, contest submission or winning probability. These remain separate actions and observations.
