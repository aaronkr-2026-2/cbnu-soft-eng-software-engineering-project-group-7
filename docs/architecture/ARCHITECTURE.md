# Architecture (Week 6)

## Context and diagram

```mermaid
flowchart LR
    S[Student] --> UI[React and TypeScript dashboard]
    T[Teacher] --> UI
    UI --> A[Data service adapter]
    A -->|API mode| R[Vinext server routes]
    R --> V[Validation and teacher-key guard]
    V --> D[(Cloudflare D1 / SQLite)]
    A -->|Explicit demo mode| L[(Browser localStorage)]
    D --> C[classes]
    D --> B[registrations]
    C -->|1 to many| B
```

This diagram covers the React scheduling application and its optional local preview. API mode and React preview share components and validation, but the API is authoritative for security and booking rules. The demo uses fictional data and does not synchronize between users.

### Components

| Component | Responsibility |
|---|---|
| `project/app/k-learn-dashboard.tsx` | Accessible student and teacher workflows; search, forms, calendar, feedback |
| `project/app/dashboard.css` | Responsive styles |
| `project/lib/class-data.ts` | API/local adapters, export and confirmation helpers |
| `project/lib/validation.ts` | Date, time, class, ID and registration rules |
| `project/app/api/classes/` | HTTP JSON operations |
| `project/lib/teacher-access.ts` | Server-side teacher bearer key |
| `project/lib/booking-sql.ts` | Atomic final-seat allocation |
| `project/db/`, `project/drizzle/` | Schema and migrations |

### ER model

```mermaid
erDiagram
    CLASSES ||--o{ REGISTRATIONS : accepts
    CLASSES {
      integer id PK
      text title
      text class_date
      text start_time
      integer capacity
      text status
    }
    REGISTRATIONS {
      integer id PK
      integer class_id FK
      text student_name
      text student_email
      text created_at
    }
```
Unique key: class_id + student_email. The atomic SQL INSERT also tests publication, future start, and remaining capacity in one write. KST is used for class scheduling.

## Full learning demonstration (GitHub Pages)

`demo/index.html` and `style.css` provide the shell. `demo/app.mjs` renders student/teacher views; `demo/model.mjs` defines rules; `demo/content.mjs` supplies original vocabulary, grammar and practice questions. LocalStorage holds demo state. This does not call the backend and has no authentication boundary.

## Critique

The modular monolith is practical for a small team: one deployment and schema, fewer network boundaries, straightforward testing. D1 is managed and supports SQLite constraints. Its limits include vendor coupling, single-operator teacher authentication, no verified student account, no cross-device confirmation history, and lack of email notifications. Local demo persistence is not safe for real PII or simultaneous multi-user writes. For real deployment, add per-user authorization, rate limits, monitoring, retention and notification workflows before using production personal data.

See [ADR 0001](adr/0001-modular-monolith.md), [ADR 0002](adr/0002-atomic-booking.md), and [ADR 0003](adr/0003-deployment-modes.md).
