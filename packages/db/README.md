# @cts/db

MySQL 8 schema and migrate runner (`mysql2`). Do not introduce Postgres tools.

## Local

From repo root:

```bash
cp .env.example .env
npm run db:up
npm run db:migrate
```

`DATABASE_URL` defaults to `mysql://cts:cts_dev@127.0.0.1:3306/cycling_travel` (see root `docker-compose.yml`).

## How migrations work

- SQL files live in `migrations/` named `001_….sql`, `002_….sql`, …
- Runner creates `schema_migrations` and applies pending files in sort order
- Each file is recorded by filename after a successful apply
- DDL is not wrapped in a transaction (MySQL implicit commits)

Phase 1 tables: `regions`, `cities` (`UNIQUE(region_id, slug)`), `routes` (`track_geojson` LineString JSON), `waypoints`, `pois`, `users`, `refresh_tokens`.

User GPS libraries (`user_tracks`) are Phase 2+ and are not in v1 migrations.
