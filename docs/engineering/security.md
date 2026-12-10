# Week 9 — Security and privacy review
| Risk | Finding | Treatment |
|---|---|---|
| Broken access control | Original teacher switch is not auth; roster and mutations lack ownership checks | High, open: do not expose backend to real users; add identity and role/ownership checks |
| Overbooking | Read then insert race | SQL trigger added, local SQLite regression passed; D1 migration pending |
| Invalid input | PATCH lacked validation; registration assumed string values | Added ID, type, date/time, length checks; full HTTP verification pending |
| Stored XSS | Untrusted names and titles | React escaping in original; demo uses textContent rather than innerHTML |
| Privacy | Original collects names/emails | Demo uses fictional names and example.com only, browser-local, reset available |
| Secrets | Cloudflare bindings required | Never commit secrets or real records; Pages uploads only demo directory |
| Abuse | No verified rate limits | Open; require rate limits and monitoring before production |
| WebMCP | Tools can attempt bookings | Original integration not verified; not exposed by demo; require authorization and explicit user intent |

Residual risk: browser storage is not encrypted or multi-user isolation. Do not enter real personal data. Production threat model, authorization tests and deployment review are outstanding.
