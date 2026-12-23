# Microservices (Week 8)

Not adopted for this MVP. K-Learn's schedule and registration workflows use one database and benefit from an atomic seat check in the same transaction boundary. Splitting class, registration and authentication into separate services would introduce network failure, deployment overhead, and distributed consistency costs without evidence of a scaling need. Keep the modular monolith; revisit service extraction only after measured bottlenecks or independent deployment needs. See [ADR 0001](adr/0001-modular-monolith.md).
