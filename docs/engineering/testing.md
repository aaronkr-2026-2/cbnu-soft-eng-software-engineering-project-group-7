# Weeks 10–11 — Reliability, style and testing
Changes: input checks added to backend routes; browser-local model separated from UI; DOM output uses textContent; database trigger prevents concurrent overbooking. Existing ESLint workflow retained; new regression workflow runs independent tests.

## Executed 2026-12-10
- `node --test tests/demo.test.mjs`: 9 passed, 0 failed. Covers draft, invalid date/time/capacity, draft rejection, last seat, duplicate, cancellation, demo-only email, serialization.
- `python tests/test_sql.py`: 3 passed, 0 failed. Includes two concurrent SQLite connections competing for one seat, cancellation, unique email.
- Not run: full Next/D1 build, HTTP integration, live GitHub Actions, browser interaction/accessibility tests, real peer review. No claim of production readiness.

## Manual acceptance / peer review checklist (pending)
1. Teacher creates draft; student cannot see it. Publish and verify visibility.
2. Reserve with demo@example.com; inspect roster and remaining seats; reload browser.
3. Try duplicate and full class, cancel class, reset local state; test narrow screen.
4. Peer reviews changes to model, SQL migration, routes and workflow; record actual reviewer, date, findings and PR URL.
5. Confirm CI run URL and Pages URL after pushing. Review the original backend separately with real D1 and authorization before exposing it.

## V2 regression update (2026-12-10)
18 JavaScript tests passed (including nine new tests for migration, seeded workspace, editing, withdrawal, assignments, attendance and scoring); 3 SQLite tests passed. `node --check demo/app.mjs` passed. Chromium browser test attempted but blocked at localhost navigation by environment policy. UI acceptance and deployed URL verification remain pending.
