# Testing (Week 11)

Verification date: 23 December 2026, on the current GitHub baseline `5756f46` plus the changes in this revision. No production user data was used.

## Reproduce

From root:
```sh
node --test tests/demo.test.mjs
python tests/test_sql.py
cd project
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm test
pnpm demo:build
pnpm build
```

`pnpm test` runs the full learning/demo regression suite plus backend validation and atomic reservation tests. Node.js 24 is recommended for the built-in SQLite and TypeScript test runner. Python tests exercise the actual SQL guard migrations, including concurrent booking and capacity reduction.

### API smoke
Use a disposable local D1 database and follow [Run](RUN.md). In a second terminal set KLEARN_TEST_KEY to your actual local teacher key (do not commit it), then run `node tests/api-smoke.mjs` from root. The script deliberately refuses a non-loopback URL. It creates and cancels a fictional test class.

### Manual acceptance walkthrough
1. Full demo: reveal and save a flashcard; complete TOPIK-style practice; submit a class assignment, confirm score in Teacher → Gradebook.
2. Teacher: create and publish a draft, inspect roster, mark attendance and export CSV.
3. Student: search, filter, sort, enroll/withdraw, navigate calendar and save ICS, reload.
4. Switch theme, resize to mobile, open sidebar and repeat navigation.
5. API: teacher key required, validate malformed input, publish, race two bookings for last seat, check roster and cancel.
6. React preview: create/edit, publish, book, export CSV and calendar, verify local receipts across reload.

### Actual local results

- Node.js tests: 32/32 passed (19 learning-demo, 8 shared validation, 5 SQLite reservation tests).
- Python SQLite guard tests: 4/4 passed (concurrent final seat, duplicate, cancelled class, capacity reduction).
- TypeScript and ESLint: passed on this revision.
- React scheduling preview and server build: verified locally.
- API smoke: local Worker and D1 integration tested; teacher authorization, invalid data, draft/publish, concurrent final seat, roster protection, duplicate, and cancellation.
- Browser smoke (Chromium): full learning demo passed flashcards and saved vocabulary, TOPIK scoring, assignment and gradebook, class creation and publication, enrollment, roster attendance and CSV, month navigation, theme switch, persistence on reload, and mobile navigation without horizontal overflow.
- Browser smoke (Chromium): React scheduling preview passed desktop/mobile, create/publish/register, saved receipts, full class, CSV/ICS, edit/cancel and month navigation.
- Existing live site: opened successfully; the new revision has not been pushed or deployed.
