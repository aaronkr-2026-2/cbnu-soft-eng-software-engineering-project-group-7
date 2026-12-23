# ADR 0001 — Keep a modular monolith

- Status: accepted for this revision.
- Context: one teacher workspace and public student schedule; small project team.
- Decision: React UI, API routes, domain validation and D1 persistence remain in one deployable application.
- Alternatives: microservices; spreadsheet-backed forms.
- Consequences: simple test/deployment and consistent booking data; Cloudflare coupling and future scaling boundaries remain.
