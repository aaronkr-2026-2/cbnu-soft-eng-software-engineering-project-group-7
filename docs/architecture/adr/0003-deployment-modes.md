# ADR 0003 — Separate static demonstration and API mode

- Status: accepted for this revision.
- Context: GitHub Pages is static hosting and cannot run API routes or a database.
- Decision: retain the full learning demo on Pages (native modules and browser-local state); share React UI and validation between an optional scheduling preview and the Vinext/Workers backend. Keep all modes explicitly separated.
- Alternatives: fake live data when API errors; maintain two unrelated frontends.
- Consequences: demo is easy to reproduce and retains learning features; users must understand local storage does not represent a real multi-user service. API mode never silently falls back to demo. Real-data hosting requires a configured D1 database, private teacher key, HTTPS and further security review.
