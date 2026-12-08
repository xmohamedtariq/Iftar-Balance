# Operating and release checklist

## Local verification (Windows)

Use Node.js 22.13+ (24 LTS recommended). Stop old Python and Node servers. From the project root:

```powershell
$env:HOST = '127.0.0.1'
$env:PORT = '8001'
npm.cmd test
npm.cmd start
```

Open `http://127.0.0.1:8001/` directly, without a Python HTTP server. `http://127.0.0.1:8001/api/health` should return JSON with `ok: true`. If a different process owns that port, choose another unused port. Stop with Ctrl+C.

## Acceptance test on a real browser

- Open the public page on desktop and mobile. Switch English/Arabic, check RTL navigation, labels and forms.
- Open the isolated sample workspace, calculate a plan, open the map, review and approve a plan.
- Dispatch a trip, record an actual handover, and confirm remaining balances and impact reports. Cancel a different trip and recalculate.
- Create an empty organization, add test facility records including coordinates, invite a test viewer, and verify its read-only access. Remove the viewer and confirm that access is revoked.
- Restart the server and check persistence. Test a backup on a separate instance. Never overwrite a running database.
- Check externally linked map directions only with approved facility coordinates; do not enable external tiles for sensitive locations.

## Before production

- Deploy behind HTTPS with persistent storage and access-controlled backups. Configure `HOST=0.0.0.0`, `SECURE_COOKIES=1`, `PUBLIC_ORIGIN=https://your-exact-domain` and a durable `DB_PATH`. Do not expose the raw Node port publicly outside the intended proxy.
- Use verified organization onboarding and a secure invite process. Review email verification, account recovery, MFA, abuse prevention and sample workspace retention. The current implementation has no email integration or central identity provider.
- Establish incident response, monitored health checks, backups, restoration practice, access review, retention/deletion policies, and a privacy/security review.
- Obtain appropriate food safety and transport guidance; confirm real handling windows, routes, packaging, consent and recipient readiness. Maintain a manual fallback process. The platform does not independently validate food safety.
- Use a suitable licensed/contracted map provider for sustained production use; OpenStreetMap standard tiles have usage requirements. The included external links are optional, not a routing SLA.
- Obtain a small real pilot with authorized organizations before a broad launch. Validate mobile usability, accessibility, language coverage and real operating loads. Do not report simulated outcomes as actual impact.

## Upgrade from 1.0 or 2.0

Stop the old server and run `npm.cmd run backup` before replacing source files if `.data/iftarbalance.sqlite` exists. Keep the backup private. Preserve `.data`, `.git` and deployment secrets; do not commit them. The database migration is additive. Reverting the application version is not guaranteed compatible with newly recorded partial handovers; restore the backup if necessary and reconcile any intervening records.

## Version 3.0 acceptance

Follow `RELEASE-3.md` to verify the new operational intelligence, partner escrow, proof, offline draft and Arabic flows. Test on HTTPS for deployment, with two consenting organizations and no beneficiary personal data.
