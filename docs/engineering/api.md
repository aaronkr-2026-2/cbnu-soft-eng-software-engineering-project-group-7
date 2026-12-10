# Week 12 — Original backend API reference
JSON API, same-origin. This is source-derived documentation; Pages demo has no HTTP API.
| Method | Path | Request | Response |
|---|---|---|---|
| GET | /api/classes | optional ?view=teacher | 200 classes array with registrationCount and remainingSeats |
| POST | /api/classes | title, description, level, classDate YYYY-MM-DD, startTime HH:mm, capacity 1–100, status | 201 class |
| PATCH | /api/classes/:id | optional title, description, level, classDate, startTime, capacity, status | 200 class |
| GET | /api/classes/:id/registrations | positive class ID | 200 registrations |
| POST | /api/classes/:id/registrations | name, email | 201 registration and classTitle |
Errors include 400 validation, 404 missing class, 409 closed/full/duplicate registration, 500 unavailable. Current original roster and teacher endpoints are not authenticated; do not expose publicly. Apply SQL guard migration before relying on capacity concurrency behavior. Capacity reductions below existing bookings remain a known issue.
