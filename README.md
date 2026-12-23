# K-Learn Hub

**Korean class scheduling and student registration** · Group 7 · Advanced Software Engineering, Chungbuk National University

K-Learn Hub helps independent Korean-language teachers manage classes, enrollment and student progress. The original scheduling MVP (server-backed) is complemented by an interactive learning workspace (browser-local) with vocabulary, grammar, TOPIK-style practice, assignments, attendance, announcements and analytics.

## Live demo

[Open K-Learn Hub on GitHub Pages](https://aaronkr-2026-2.github.io/cbnu-soft-eng-software-engineering-project-group-7/) — the existing deployed workspace was opened and verified on 23 December 2026. **This new revision is not yet pushed or redeployed.** The Pages workflow deploys the full learning demo from `demo/`. It is a browser-local demonstration, not a shared live database. See [Deployment](docs/architecture/DEPLOYMENT.md).

Repository: [Group 7 on GitHub](https://github.com/aaronkr-2026-2/cbnu-soft-eng-software-engineering-project-group-7).

## Quick start — full learning workspace

Install Python 3 and, from the repository root, run:

```sh
python -m http.server 8000 --directory demo
```

Open http://localhost:8000. No backend or account required. Use fictional information only. Switch Student/Teacher in the sidebar. Reset demo data restores fictional sample classes.

| Student | Teacher |
|---|---|
| Overview, search/filter/sort, enroll/withdraw, calendar, class reviews | Dashboard, create/edit/publish/cancel, roster and attendance CSV |
| Flashcards, saved vocabulary, grammar and TOPIK-style practice with scores | Create auto-graded assignments and inspect gradebook |
| Assignments, announcements and profile | Post announcements, enrollment analytics and feedback |

The full demo retains the existing local data key, dark appearance, and learning modules. The new UI adds month navigation, ICS export, KST validation, availability/status filters, sort, responsive sidebar and improved status/capacity information.

## React scheduling preview (optional)

Requires Node.js 24 recommended (at least 22.13) and pnpm 11.25.0. This is a **separate, focused scheduling preview** sharing the API-mode React UI, with its own sample data. It does not replace the full learning demo.

```sh
npm install -g pnpm@11.25.0
cd project
pnpm install --frozen-lockfile
pnpm demo
```

Open the localhost URL shown in the terminal (normally http://127.0.0.1:5173).

## Backend mode (local D1)

From `project/` once dependencies are installed:

```sh
pnpm build
pnpm exec wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0000_aberrant_ultimatum.sql
pnpm exec wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0001_registration_guard.sql
pnpm exec wrangler d1 execute DB --config dist/server/wrangler.json --local --persist-to .wrangler/state --file drizzle/0002_capacity_update_guard.sql
```

Run the three migration files in order on a fresh DB. For an already initialized DB, apply only missing migrations (guard files are idempotent). Create **dist/server/.dev.vars** with a private value `KLEARN_TEACHER_KEY=<your-random-secret-of-at-least-16-characters>`. Do not commit it. Then:

```sh
pnpm start --port 8787
```

Open http://127.0.0.1:8787. Click Teacher and enter your key. Create a future class and publish it. API mode does not use fictional seeded data or silently fall back to demo. See [Run](docs/guides/RUN.md) for more details and [API](docs/api/README.md).

## Verification

```sh
cd project
pnpm lint
pnpm typecheck
pnpm test
python ../tests/test_sql.py
pnpm demo:build
pnpm build
```

[Testing record](docs/guides/TESTING.md) · [CI workflow](.github/workflows/ci.yml) · [Security audit](docs/audits/SECURITY.md)

## Team

Group 7, CBNU Advanced Software Engineering.

- [Chessy10](https://github.com/Chessy10) — confirmed GitHub account, latest commit on main is attributed to this account (Git author name ManhDo).
- [trannguyenvu03](https://github.com/trannguyenvu03) — confirmed team member.
- Git history also shows the contributor `huynhduyan15`; the team should confirm whether this is a current member.

Repository history at commit `5756f46`: 25 commits authored under ManhDo (15), trannguyenvu03 (6), huynhduyan15 (4). No new remote commit is claimed by this local revision.

## Architecture and scope

React/TypeScript dashboard, Vinext (Next-compatible API routes), Vite, Cloudflare D1 with Drizzle ORM, pnpm and GitHub Actions. The full static demo consists of HTML/CSS/native JavaScript modules for richer educational interactions. The React scheduling preview shares its UI with the API app via a local data adapter. Teacher API operations require a server-side key. Duplicate bookings and over-capacity bookings are constrained via atomic SQL. There are no payments, full LMS, verified student accounts, automated email notifications or production-grade multi-user authentication.

- [Documentation index](docs/README.md)
- [Product vision](docs/product/VISION.md) and [original proposal](docs/product/ORIGINAL_PROPOSAL.md)
- [Architecture diagram and critique](docs/architecture/ARCHITECTURE.md)
- [Final repository checklist](docs/FINAL_CHECKLIST.md)

## License

[MIT License](LICENSE) proposed for the group's original work. The team must confirm licensing rights before public distribution. Vendored third-party code retains its own notices; see [Sites plugin license](project/build/sites-vite-plugin.LICENSE) and [Tailwind vendor license](project/vendor/shadcn-tailwind-4.13.0.LICENSE.md).

## AI use

ChatGPT/Codex assisted product planning, document drafts, implementation, security remediation and test preparation. See [AI_LOG.md](AI_LOG.md) for actual milestone entries and verification limitations. Team members remain responsible for reviewing, understanding, testing and approving all generated content. No interview or human review is claimed without evidence. The existing live deployment and prior history were verified; the new revision still requires GitHub push, CI and redeployment.
