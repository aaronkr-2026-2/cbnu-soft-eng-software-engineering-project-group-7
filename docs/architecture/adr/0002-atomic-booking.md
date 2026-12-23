# ADR 0002 — Atomic seat reservation

- Status: accepted for this revision.
- Context: a separate count followed by an insert can overbook the final seat.
- Decision: reserve with one conditional SQLite INSERT...SELECT statement and a unique class/email index; reject when no row is returned.
- Alternatives: client-only checks; read-then-write; external queue.
- Consequences: database enforces capacity and duplicate email under concurrent writes; SQL is SQLite-specific. Test against actual SQLite and verify D1 deployment separately.
