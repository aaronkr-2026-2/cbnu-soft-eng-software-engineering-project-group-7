# Architecture decision records
## ADR-001 (Week 8): Retain modular monolith
Accepted recommendation, pending team approval. Independent microservices would add network failure, deployment overhead and cross-service booking consistency costs. One small product and database need no independently scaling services. Revisit after demonstrated load or distinct ownership.
## ADR-002: Separate static demonstration from full-stack application
Accepted implementation. Pages is static; a browser-local model preserves core interaction without credentials. Tradeoff: no cross-device synchronization or real role isolation. Deploy only demo assets, not the full repository.
## ADR-003: Enforce capacity on writes
Implemented SQL trigger plus existing unique index. An atomic database guard is more reliable than checking seat count only before inserting. SQLite concurrency tests pass; actual D1 behavior requires verification after migration.
