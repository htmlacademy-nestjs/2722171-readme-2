# Module 4: PostgreSQL and Prisma

The blog service owns a PostgreSQL 14 database described by Prisma. The
repository contains the schema, initial migration and an idempotent seed.
Nx targets cover validation, client generation, migration, reset and seeding.

`apps/blog/docker-compose.dev.yml` starts PostgreSQL and PgAdmin with
healthchecks and persistent volumes. Ready-to-run HTTP requests are available
in `requests/api-gateway.http`.
