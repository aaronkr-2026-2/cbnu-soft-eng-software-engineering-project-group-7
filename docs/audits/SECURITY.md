# Security audit (Week 9)

Date: 23 December 2026. Reviewed the uploaded 10 December source and this revision. This is a source-level assessment with targeted regression tests, not a penetration test or external security certification.

| Finding | Risk in baseline | Mitigation in revision | Residual |
|---|---|---|---|
| Open teacher CRUD and roster endpoints | High: anonymous writes and student PII | Server-side bearer key; fail closed if missing/short. UI role is not authorization. | Shared key, no fine-grained accounts or brute-force controls. |
| Concurrent final-seat booking | High: overbooking | Conditional SQL insert checks status/time/capacity; unique index | Load test on deployed D1 and monitor. |
| Invalid class edits | Medium: corrupt schedule/capacity | Shared strict validation; capacity update predicate | No optimistic concurrency control for unrelated teacher edits. |
| Untrusted JSON and email | Medium | Type, size and format validation; normalize booking email | No email ownership confirmation or CAPTCHA. |
| CSV formulas | Medium | Quote fields and prefix spreadsheet-formula-leading input | Review export handling with real staff. |
| Privacy and secrets | High | Ignore .env/.dev.vars/database state; roster no-store; demo sample-only | Define retention, deletion, privacy notice and legal basis before real data. |
| Public booking endpoint | Medium | No roster exposure to students; parameterized SQL | No per-IP limits, abuse protection or bot detection. |

## Verification and limitations

- Unit tests check input validation; SQLite tests verify duplicate, closed/past/full classes and final-seat race.
- Local API smoke test results, if run, are in [Testing](../guides/TESTING.md).
- Use HTTPS; rotate the teacher key; do not store keys in source, client bundle or URLs. The UI keeps the bearer key in memory only.
- Static demo has no security boundary by design. Do not enter actual names or emails.
- Before real-data launch: enforce identity-based access, verified email, rate limiting and abuse detection, retention/deletion, audit logging, privacy review, dependency scanning and deployed integration checks.
