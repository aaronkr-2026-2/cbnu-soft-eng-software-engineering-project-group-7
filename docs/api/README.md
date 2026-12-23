# API reference

Base URL: the deployed worker origin, or the local server from [Run](../guides/RUN.md). Responses are JSON. Teacher requests require `Authorization: Bearer <private-key>`; public endpoints do not require a key.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | /api/classes | Public | Upcoming published classes with registrationCount and remainingSeats |
| GET | /api/classes?view=teacher | Teacher | All classes, including drafts and cancelled |
| POST | /api/classes | Teacher | Create a validated draft or published class |
| PATCH | /api/classes/:id | Teacher | Edit fields, change status, protect existing enrollment capacity |
| GET | /api/classes/:id/registrations | Teacher | Roster for a specific class (contains personal data) |
| POST | /api/classes/:id/registrations | Public | Atomically reserve an available seat |

Class example:
```json
{"title":"Korean Conversation","description":"Practice conversational skills","level":"Beginner","classDate":"2099-01-15","startTime":"10:00","capacity":12,"status":"draft"}
```
Registration example:
```json
{"name":"Sample Learner","email":"sample@example.invalid"}
```
Booking returns HTTP 201 and the registration with classTitle. Errors return an error message: 400 invalid input, 401 missing/wrong teacher key, 404 unknown class, 409 duplicate/full/closed/capacity conflict, 503 teacher key not configured, 500 unexpected failure. Dates and times reference Asia/Seoul; class IDs are positive integers. No payments, account authentication or notification endpoints.
