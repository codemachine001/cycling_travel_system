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

Phase 1 tables: `regions`, `cities` (`UNIQUE(region_id, slug)`), `routes` (`track_geojson` LineString JSON), `waypoints`, `pois`, `users` (AES-256-CBC email/display_name + `email_hash`), `user_identities` (social), `email_challenges` (passwordless), `refresh_tokens`.

## PII at rest

- **Encrypt** `email` and `display_name` with AES-256-CBC, random 16-byte IV per field (`packages/db/src/pii.ts`). Keys: `PII_ENCRYPTION_KEY`, `EMAIL_HASH_PEPPER` (64 hex chars each). Server-side only — never import from `apps/web`.
- **Lookup:** `email_hash` = HMAC-SHA256(pepper, lowercase trimmed email). Support tools search with the same hash; they do not decrypt every row.
- **Passwords / refresh tokens:** one-way hashes. `password_hash` is nullable (email magic-link signup).

If you already applied an older `001_init.sql` locally: `docker compose down -v`, then `npm run db:up` and `npm run db:migrate`.

User GPS libraries (`user_tracks`) are Phase 2+ and are not in v1 migrations.
