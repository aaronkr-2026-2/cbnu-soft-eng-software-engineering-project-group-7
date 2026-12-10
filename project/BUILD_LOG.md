# K-Learn Hub - Build Log

## 2026-11-20 - Reliable Programming and Code Style Pass

### 1. Objective

Improve code consistency, input validation, error handling, and automated code-quality checks without adding new product features.

### 2. Changes Made

| Area | Before | After |
|---|---|---|
| Coding conventions | No dedicated style guide | Added `docs/STYLE.md` |
| Code formatting | No dedicated Prettier configuration | Added Prettier configuration and scripts |
| Automated linting | No dedicated GitHub Actions lint workflow | Added `.github/workflows/lint.yml` |
| Input validation | Validation logic was implemented directly in API routes | Added reusable helpers in `lib/validation.ts` |
| Class creation | Basic required-field and capacity checks | Added stricter title, date, time, and description checks |
| Component structure | Class creation dialog contained both submission logic and form UI | Extracted the form UI into a separate `CreateClassForm` component |

### 3. Verification Results

| Check | Result |
|---|---|
| ESLint | Passed locally - 0 errors |
| Prettier format check | Passed locally |
| Production build | Passed locally |
| Valid class creation in browser | Passed |
| Browser invalid-input prevention | Observed |
| Direct API invalid-input tests | Not yet verified |
| API failure and retry tests | Not yet fully verified |
| GitHub Actions CI | Pending push and verification |

### 4. Refactoring

Reusable validation helpers were introduced in `lib/validation.ts` to reduce repeated validation logic.

The class creation form was extracted from `CreateClassDialog` into a separate `CreateClassForm` component. This separates form rendering from dialog submission logic and improves component organization.

After refactoring, ESLint, Prettier, and the production build all completed successfully.

### 5. Known Limitations

- Browser input controls can block invalid data before requests reach the server.
- Direct API testing is still needed to verify server-side rejection.
- API failure and retry behavior has not been fully tested.
- GitHub Actions success must be confirmed after pushing changes.

### 6. Next Steps

- Review remaining validation and failure-handling requirements.
- Perform direct API tests for invalid input.
- Verify API error and timeout handling.
- Commit and push the changes to GitHub.
- Confirm the GitHub Actions workflow passes.

### 7. AI Usage

See the repository root `AI_LOG.md` for the AI assistance record.

## Week 5 · Features, scenarios and stories — draft for team review

Reviewing the registration workflow revealed a difference between displaying a free seat and promising that seat to a learner. The dashboard can show a useful count when someone opens the schedule, but another learner can register while the first person is filling out the form. That observation connects the student scenario to an existing sprint backlog item and gives the team a measurable acceptance check for the final seat.

The setup assistant scenario raised a different question. A teacher might delegate entry of dates and times without wanting to share student email addresses. A separate dashboard would add screens before the team knows whether teachers actually delegate this task. The feature list therefore reuses the class editor and defers assistant permissions until that assumption is checked. Drafting and publishing were also combined into one class lifecycle in the product inventory.

The learner profile still needs an interview. The team should record three actual corrections, revise the affected stories and link the resulting GitHub Issues before submission.

Team review and signatures: pending.

## 2026-12-10 — Weeks 6–13 retrospective
Added independent Pages demo and CI, SQL write guard for seat allocation, improved API validation and engineering docs. 9 Node and 3 SQLite tests passed locally. See docs/engineering/checklist.md at repository root for remaining evidence. Full-stack build and D1 integration remain unverified, as do peer review and actual deployment.

## V2 browser-local workspace — 2026-12-10
Extended the static demo outside `project/` into student and teacher workspaces. Preserved backend code. Added nine JavaScript regression tests (18 passing total); three SQLite guards still pass. Browser automation blocked by localhost policy. Deployment and user acceptance pending.
