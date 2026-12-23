# Code review (Week 11)

This is a local AI-assisted source review, not a human peer review or a reviewed PR.

## Review findings and disposition

- Missing auth on teacher APIs: added server-side access guard.
- Last-seat race: replaced read-then-write booking with atomic SQL.
- Class edit validation and capacity reduction: enforced shared validation and a database predicate.
- Clean clone failed because ignored Sites deployment config was required: made that configuration optional for the standard local build.
- Dashboard lacked search/filter, schedule and editing UX: implemented shared responsive dashboard.
- Demo and API modes must not be confused: explicit adapter and display label.
- Remaining: shared-key authorization, no email verification or cross-device student accounts, no deployed D1 load test.

Human reviewer and reviewed PR link: **pending**. Team should create a feature branch, open a PR using the template, review the actual diff and attach the PR link only after a reviewer has reviewed it.
