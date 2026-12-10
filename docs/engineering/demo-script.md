# Final presentation / live walkthrough
1. Problem: teachers coordinate classes through fragmented messages; learners need transparent seats.
2. Open the Pages demo after deployment. Teacher view: create a draft, switch to student view to show it is hidden, publish it, then reserve using Demo Student / demo@example.com.
3. Show remaining seats, teacher roster and persistence after reload. Use a one-seat class for the full-class case. Explain browser-local scope.
4. Walk through demo/model.mjs: input checks, status transitions and duplicate/capacity rules. Explain demo/app.mjs renders text safely.
5. Walk through project/drizzle/0001_registration_guard.sql and tests/test_sql.py: the old read-before-insert can race; the database guard protects the write. Explain 3 SQLite tests, not D1 verification.
6. Show architecture, ADR rejecting microservices, security limitations, CI status once available, and AI_LOG.md. Finish with limitations and next steps. Use an actual Week 2 screenshot/commit if available; do not invent one.

## V2 walkthrough
Use the root README walkthrough: flashcards and quiz, publish/enroll, assignment submission and gradebook, attendance CSV, and announcements. Reset local data before a fresh demonstration only with permission.
