# Week 6 — Architecture and critique (2026-12-10 retrospective)
```mermaid
flowchart LR
  U[Teacher / Student] --> R[React dashboard]
  R --> A[Next API routes]
  A --> V[Validation and booking rules]
  V --> D[(Cloudflare D1 / Drizzle)]
  U --> P[GitHub Pages demo]
  P --> M[Pure JS model]
  M --> L[(Browser local storage)]
```
The original application is a modular monolith with presentation, HTTP handlers, validation and persistence. The separate static demonstration uses no production database. The original UI bundles both roles, which simplifies the MVP but is not an authorization boundary. API handlers are coupled to D1; the demo model is dependency-free and testable. The original read-then-insert booking logic has a race; a database trigger now enforces the last-seat invariant at insertion. D1 integration remains to be verified. A future service layer and authenticated ownership checks would improve testability and isolation. Do not confuse the demo with a production service.

## V2 static workspace
The demo now includes learning content (`content.mjs`), domain operations (`model.mjs`), rendering (`app.mjs`) and persisted local state. Teacher and student views share state in one browser only. This is not a backend expansion; all new learning and attendance features are demo-local.
