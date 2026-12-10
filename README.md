# K-Learn Hub | Group 7

**CBNU · Advanced Software Engineering · December 2026**

A Korean-language learning and classroom management workspace for independent teachers and students. The original registration MVP has been extended into an interactive learning-management demonstration.

## Live demo

[Open K-Learn Hub on GitHub Pages](https://aaronkr-2026-2.github.io/cbnu-soft-eng-software-engineering-project-group-7/)

The URL is expected after successful deployment; live availability has not been verified. No installation or account is required for the browser-local demo. Choose Student or Teacher from the sidebar. Use only fictional data.

## Features in the GitHub Pages edition

| Student workspace | Teacher workspace |
|---|---|
| Dashboard with learning statistics | Dashboard with enrollment statistics |
| Search/filter published classes | Create, edit, publish and cancel classes |
| Enroll and withdraw; view personal schedule | Roster, attendance and CSV export |
| 12 Korean flashcards with English/Vietnamese meanings | Create single-question multiple-choice assignments |
| Saved vocabulary and six grammar lessons | View automatically graded submissions |
| Six original TOPIK-style practice questions and score history | Post class announcements |
| Submit assignments and view scores | View enrollment utilization and student reviews |
| Class reviews, announcements and display-name profile | Class schedule |

Both views support responsive layout, light/dark appearance and browser-local persistence. TOPIK-style questions are original practice material, not an official exam. The interface is English; vocabulary includes Korean and Vietnamese.

## Quick start

```sh
python -m http.server 8000 --directory demo
```

Open http://localhost:8000 in a browser. Click Reset demo data to restore the seeded workspace (this deletes local changes). One fictional student is enrolled in Everyday Korean and has a sample assignment.

### Demo walkthrough

1. Student → Learning center: reveal and save a flashcard.
2. Student → TOPIK practice: submit six questions and inspect the score.
3. Teacher → Manage classes: create a draft, publish it and inspect its roster.
4. Student → Explore classes: enroll; check My classes and Calendar.
5. Teacher → Assignments: create a question for that class.
6. Student → Assignments: submit an answer. Teacher → Gradebook: inspect the score.
7. Teacher → Students & attendance: mark attendance and export the CSV.
8. Teacher → Announcements: post a message; switch to Student and view it.

## Architecture

- `demo/`: HTML, CSS and native JavaScript modules. `model.mjs` contains domain rules, `content.mjs` contains original learning material, `app.mjs` renders views, and LocalStorage retains state.
- `project/`: preserved original React/TypeScript application with Next-style API routes, Cloudflare D1 and Drizzle. The expanded demo features are **not** implemented in this backend.
- `tests/`: JavaScript regression tests and SQLite registration-guard tests.
- `.github/workflows/`: code quality, regression tests and Pages deployment.
- `docs/engineering/`: architecture, ADRs, security, deployment, testing and course documentation.

## Testing

```sh
node --test tests/demo.test.mjs
python tests/test_sql.py
```

Local result: 18 JavaScript tests and 3 SQLite tests passed. JavaScript syntax was checked. Automated browser testing could not complete because the environment blocked localhost navigation; full browser and deployed-site verification remain pending. The original backend build and Cloudflare integration were not re-tested for this edition.

## Deployment

Commit the contents of the update package to the repository root, preserving paths. In Settings → Pages select GitHub Actions. In Actions select **Deploy K-Learn Hub demo** and run it on `main`. Deployment also triggers for relevant pushes to `main`. See [upload guide](UPLOAD_GUIDE.md). Organization permissions may be required.

## Scope, privacy and limitations

This is an educational single-browser demonstration, not a production LMS. Role switching is not authentication. Data is not shared across devices, and quiz answers are visible in source code. No real student records, passwords or payment details should be entered. Attendance is recorded per class rather than per recurring session. There is no live video, external email delivery, file upload or official TOPIK exam integration. The demo does not provide the original backend WebMCP integration. A production release would require server-side authentication, authorization, database synchronization and additional testing.

## Course documentation

- [Original project proposal and historical README](docs/engineering/initial-plan.md)
- [Sprint 01](SPRINT_01.md)
- [AI usage log](AI_LOG.md)
- [Architecture](docs/engineering/architecture.md) · [ADR](docs/engineering/adr.md) · [API](docs/engineering/api.md)
- [Security](docs/engineering/security.md) · [Testing](docs/engineering/testing.md) · [Course checklist](docs/engineering/checklist.md)
- [Build log](project/BUILD_LOG.md) · [Licensing](docs/engineering/licensing.md)

Human review, course checklist confirmation and live deployment are still required. Historical plans are not evidence of completed work.
