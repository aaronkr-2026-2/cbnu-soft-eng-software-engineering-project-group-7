# AI_LOG.md

Every time you update your project, please make a note of what you did in the `AI_LOG.md` file, according to the following template.

---

## [Milestone name] — [Date]
**Tool(s) used:**
**What I asked for:**
**What I kept as-is:**
**What I changed or rejected, and why:**
**Something the AI got wrong that I had to catch:**

---
# AI Usage Log

This document records how AI tools were used during the development of K-Learn Hub.

## 2026-09-17 — Project Idea and MVP Scope

### Tool
ChatGPT / Codex

### Purpose
Refine the initial project idea and define a realistic MVP for Week 3.

### Prompt Summary
Asked AI to analyze the K-Learn Hub idea and identify the smallest working product that could demonstrate the main concept.

### AI Contribution
AI suggested the following core workflow:

1. A teacher creates and publishes a class.
2. A student browses available classes.
3. A student registers for a class.
4. The teacher views the class roster.

### Human Review
The team reviewed the proposed scope and selected these functions as the Week 3 MVP. Optional features such as payments, attendance, lessons, and an AI tutor were postponed.

---

## 2026-09-18 — MVP Implementation

### Tool
ChatGPT / Codex

### Purpose
Generate an initial working prototype.

### Prompt Summary
Asked AI to create a web-based MVP based on the approved K-Learn Hub workflow.

### AI Contribution
AI assisted with:

- User interface implementation.
- Class creation and publishing.
- Student registration.
- Teacher roster display.
- Database schema and migration.
- API routes and validation.

### Human Review
The team downloaded the source code, installed the dependencies, initialized the database, ran the application locally, and manually tested the main workflow.

---

## 2026-09-19 — Debugging and Local Setup

### Tool
ChatGPT / Codex

### Purpose
Resolve local installation and runtime problems on Windows.

### Problems Encountered

- `pnpm` permission error caused by Corepack.
- Node.js version incompatibility.
- Missing `node:sqlite` module.
- Cloudflare/Vinext development server connection error.

### AI Contribution
AI recommended:

- Upgrading to Node.js 22.13 or later.
- Running pnpm through `npx`.
- Applying the local D1 database migration.
- Running the built application through Wrangler.

### Human Review
The commands were executed manually in VS Code, and the application was verified locally.

---

## 2026-09-19 — Documentation

### Tool
ChatGPT / Codex

### Purpose
Prepare the Week 3 project documentation.

### AI Contribution
AI assisted in drafting:

- Product Vision.
- MVP Status.
- Core Workflow.
- Current Limitations.
- Product Roadmap.
- Acceptance Criteria.
- Product Backlog suggestions.

### Human Review
The team reviewed the documentation and updated it to match the actual state of the project.

---

## Verification Statement

AI-generated suggestions and code were reviewed and tested by the project team. The team remains responsible for the final implementation, documentation, and submitted repository.


---

## 2026-10-08 — Week 4: Sprint 01 planning

**Tools used:** ChatGPT / Codex, read-only GitHub retrieval, local ZIP/PDF inspection.

**User request:** "mày hãy thực hiện bài tập này cho tao, và hay chi tiết cho tao biết tao cần update hay upload file nào lên github" (prepare the homework and explain exactly which files to update or upload).

**Prompt context:** Week 4 requires a one-week goal, at least five prioritized backlog items, two refined items, small assigned tasks, asynchronous check-ins, a Definition of Done and an AI-use record. Use the existing K-Learn Hub MVP and ask before writing to GitHub.

**Retained in the proposed deliverable:** The create/publish/register/roster workflow, current React/TypeScript and D1 implementation, existing AI-log history, and a small one-week scope.

**Changed or rejected:** Broad feature expansion was deferred. Input-validation reliability and repeatable regression checks were selected instead. Hours were used rather than unexplained story points. No retrospective sprint activity, test pass, human review or team agreement was invented.

**Error caught during source review:** The registration route uses body.name?.trim() and body.email?.trim() after a TypeScript cast. A cast does not validate incoming JSON: non-string fields can throw and reach the generic 500 handler. BL-01 addresses this source-level defect; it has not yet been reproduced against a running server in this session. The review was AI-assisted, not claimed as an independently discovered human finding.

**One decision and its explainable rationale:** Keep the existing stack and prioritize reliable registration over adding new features. The existing user workflow already addresses the product need; a small validation fix plus regression coverage is easier to finish and verify within a student-sized sprint. The project owner should review and be able to explain this reasoning before submission.

**Verification actually performed:** Read the Week 4 homework requirements and relevant code/schema/package metadata; checked current GitHub files against the uploaded source; checked the planning document for all six homework requirements and consistent hour totals. No application build, lint, runtime/API test, browser acceptance test or sprint implementation was performed for this documentation submission.

**Artifacts:** SPRINT_01.md; this appended AI_LOG.md entry; a navigation/status note added to the existing root README.md.

**Review and repository status:** Prepared for owner review. No GitHub files were changed by this planning task. Proposed initial task owner: Chessy10; one-week window: 8–15 October 2026; availability is a planning assumption. No new Issue/PR/commit is claimed. Baseline inspected: 64bb150d7ee53fce0cf366beeb19c5515557c59c.

**Historical-log note:** Earlier entries above are preserved from GitHub as historical statements; their past test claims were not re-verified in this session.

---

## 2026-11-20 - Reliable Programming: Code Quality and Validation

**Tools used:** ChatGPT, VS Code, PowerShell, ESLint, Prettier, pnpm, Vinext.

**What I asked for:**
Improve code quality, document coding conventions, configure automated linting, and strengthen input validation.

**What I kept as-is:**
- Existing React, TypeScript, Vinext and Cloudflare D1 architecture.
- Existing class creation, publishing, registration and roster workflow.
- Existing database schema and migrations.

**What I changed or rejected, and why:**
- Added `project/docs/STYLE.md` for coding and UI conventions.
- Added Prettier configuration and scripts.
- Added a GitHub Actions workflow for ESLint.
- Added reusable validation helpers in `project/lib/validation.ts`.
- Strengthened class creation input validation.
- Extracted the class creation form into a separate `CreateClassForm` component.
- Avoided adding new product features because this task focuses on reliability.

**Something the AI got wrong that I had to catch:**
Browser-native date, time and number inputs blocked invalid values before they reached the server. These browser checks were not treated as proof of server-side validation.

**Verification performed:**
- ESLint passed locally.
- Prettier check passed locally.
- Production build completed successfully.
- Valid class creation was tested in the browser.
- Direct API invalid-input tests and API failure scenarios still require verification.

**Human review:**
The project owner ran the checks and tested the application locally.

**Repository status:**
Changes are prepared locally. GitHub commit, push and Actions success have not yet been verified.

## Week 5 · Product discovery
ChatGPT used the existing README, Sprint 01, dashboard and API evidence, and the Week 5 slides to draft personas, scenarios, stories, a feature audit, issue text and a build-log entry. The owner confirmed that no interview has taken place. The assistant role is a hypothesis. A separate assistant dashboard was cut from proposed scope. Source inspection identified a final-seat concurrency question, with runtime verification still pending. Human review, interview corrections, signatures and GitHub issue links are outstanding.

### Week 5 follow-up — simulated learner feedback

ChatGPT role-played P2 and suggested three interview hypotheses about schedule priority, retrieving confirmation and handling a full class. The suggestions are marked as provisional in the product documents. Real-person validation is pending.


---

## 2026-12-09 - Reliable Programming: Final CI Fix

**Tools used:** ChatGPT, VS Code, PowerShell, GitHub Actions, ESLint, pnpm.

**What I worked on:**
- Reviewed the Reliable Programming requirements.
- Added coding conventions, formatting and linting configuration.
- Added a GitHub Actions workflow to run ESLint.
- Added reusable input validation helpers and improved class creation validation.
- Refactored the class creation form into a separate component.

**Local verification:**
- ESLint passed locally.
- Prettier format check passed locally.
- Production build passed locally.
- Valid class creation was tested in the browser.

**CI troubleshooting:**
- The first GitHub Actions run failed because the pnpm cache configuration referenced a missing lockfile path.
- Updated the workflow configuration and pushed a follow-up fix.
- The latest workflow run must be checked to confirm the final result.

**Remaining limitations:**
- Direct API invalid-input tests and API failure/retry scenarios still need verification.

**Human review:** The project owner reviewed the changes and ran the local checks.

## 2026-12-10 — Retrospective Weeks 6–13 and Pages demo
Tool: ChatGPT. Requested: complete current milestones and make a GitHub-hostable project demo. AI inspected the supplied repository, authored a static class-management demo, regression tests, SQL guard, validation changes, workflows and engineering documentation. Local test results: 9 JS + 3 SQLite passed. AI initially proposed a vocabulary-learning direction before seeing source; source confirmed class scheduling, so that proposal was rejected. The Pages-only path was selected instead of attempting to host a dynamic API on Pages. Team acceptance, real interview, peer review, license approval, original full-stack build and live deployment are pending; no fabricated evidence.

## 2026-12-10 — Expanded browser-local learning workspace
AI assisted with implementing the V2 static UI, class editing/withdrawal, flashcards, grammar content, practice scoring, assignments, attendance, CSV, announcements, reviews, profile and documentation. Local JavaScript and SQLite tests passed (18 + 3). Browser automation was blocked by environment policy at localhost navigation; no live deployment or human acceptance review is claimed. The original backend was retained and expanded functions are browser-local only. Human review and repository integration remain pending.

## 23 December 2026 — professional revision and final checklist

**Tools:** ChatGPT/Codex, Git, Node/pnpm, Python, Chromium browser tests, Wrangler/D1 local runtime.

**Actual request:** Improve K-Learn professionally and satisfy the instructor's supplied Final Repo Checklist. User supplied the repository and confirmed member account.

**Baseline:** Existing live Pages site opened; GitHub main commit 5756f46f8c0e1fb4d01d62af7515c291bf8f6388 was cloned read-only. Full history shows 25 commits (ManhDo 15, trannguyenvu03 6, huynhduyan15 4). No remote write, fake contribution, or review was performed. The baseline already included a rich browser-local learning demonstration; it was retained and improved.

**Milestone consolidation (prepared today, not backdated):**

- Weeks 2–3: revised vision, README with verified existing live URL, scope and confirmed account identities.
- Week 4: canonical sprint/Markdown board document retained from historical plan.
- Week 5: canonical persona and story files; simulated persona material labeled; actual interviews not claimed.
- Weeks 6–8: documented architecture, deployment and monolith decision; preserved original learning demo, additional React scheduling preview and D1 application explicitly separate.
- Weeks 9–10: implemented teacher-key API guard, atomic booking SQL, validation, capacity protection, CSV formula defense, responsive design and lint configuration.
- Week 11: wrote and executed regression tests; browser smoke and local Worker/API verification performed. Human peer review and reviewed PR not claimed.
- Week 12: created docs index, run/API guide, three ADRs, CI workflow and PR template.
- Week 13/final: supplied MIT license text subject to group rights approval, final checklist and update guide. Existing third-party notices and prior presentation assets retained.

**Verification:** See docs/guides/TESTING.md for actual test and build evidence. The original demo's modules and historical reports are preserved. Live Pages currently shows previous revision; the new revision still needs a real GitHub commit, CI, and deployment. No claim was made of submitting before the deadline, completing human interviews or deploying the new backend.
