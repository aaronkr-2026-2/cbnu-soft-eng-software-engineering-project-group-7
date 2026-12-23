# Product vision (Weeks 2–3)

**Product:** K-Learn Hub — Korean class scheduling and student registration.

**Pitch:** Independent Korean-language teachers often manage availability, sign-ups and student lists in disconnected tools. K-Learn brings those steps into one consistent workflow: create a class, publish it, reserve a seat and review the roster.

**Target users:** One independent teacher or a small teaching operation; learners seeking a Korean class at a suitable level and time. Personas are fictional hypotheses, not interview findings. See [Personas](PERSONAS.md) and [User stories](USER_STORIES.md).

## MVP

- Teacher: draft, edit, publish, cancel classes; set date, time, level and available seats; inspect and export roster.
- Student: browse, filter, search, view calendar, reserve an available seat, check a local confirmation receipt and download an ICS event.
- System: validate inputs, prevent duplicate bookings and overbooking, enforce protected teacher operations in API mode, show clear outcomes.
- Full learning demo only: flashcards, saved vocabulary, grammar, original TOPIK-style questions, assignments/gradebook, attendance, announcements, reviews and analytics.
- Out of scope: payments, video teaching, full synchronized LMS, verified student accounts, automated notifications and multi-tenant role management.

## Implemented stack

React, TypeScript, Vite/Vinext (Next-compatible app routes), Cloudflare Workers/D1 and Drizzle ORM. The full learning demo uses native browser modules and localStorage. The separate Vite scheduling preview shares the React UI with the backend. Both demos use fictional local data and are not the production API. GitHub Actions runs tests and builds both modes.

## Team and process

Group 7 — Advanced Software Engineering, Chungbuk National University. Confirmed accounts: Chessy10 and trannguyenvu03. A third historical author, huynhduyan15, has commits; team membership requires confirmation. See the root README for the verified commit-history summary.

[Original proposal](ORIGINAL_PROPOSAL.md) | [Sprint plan](../process/SPRINT_01.md)
