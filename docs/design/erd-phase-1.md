# Phase 1 ERD — cycling travel system

**Canonical diagram for DB design.** Matches `packages/db/migrations/001_init.sql`.  
Word export (open in OneDrive/Word): [`cycling-travel-system-erd-phase-1.docx`](./cycling-travel-system-erd-phase-1.docx).  
Coordinates: **WGS-84**. Member email/display name: **AES-256-CBC + IV**. Support lookup: **`email_hash`**.

Source of truth for columns is the SQL file. This page is the human ERD.

```mermaid
erDiagram
  regions ||--o{ cities : contains
  cities ||--o{ routes : has
  routes ||--o{ waypoints : ordered
  routes ||--o{ pois : has
  users ||--o{ user_identities : sso
  users ||--o{ refresh_tokens : sessions

  api_error_logs {
    char request_guid PK
    datetime occurred_at
    varchar method
    varchar path
    smallint status_code
    varchar error_code
    varchar message
  }

  regions {
    bigint id PK
    varchar slug UK
    varchar name_zh
    varchar name_en
    char country_code
    enum default_map_provider
    tinyint is_published
    datetime created_at
    datetime updated_at
  }

  cities {
    bigint id PK
    bigint region_id FK
    varchar slug "UNIQUE(region_id, slug)"
    varchar name_zh
    varchar name_en
    decimal center_lat
    decimal center_lng
    tinyint is_published
    datetime created_at
    datetime updated_at
  }

  routes {
    bigint id PK
    bigint city_id FK
    varchar slug UK
    json title
    json summary
    enum difficulty
    decimal distance_km
    int elevation_gain_m
    int elevation_loss_m
    int elevation_min_m
    int elevation_max_m
    json track_geojson "LineString WGS-84"
    json bounds
    enum status "draft|published"
    varchar content_hash
    datetime published_at
    datetime created_at
    datetime updated_at
  }

  waypoints {
    bigint id PK
    bigint route_id FK
    int seq "UNIQUE(route_id, seq)"
    json name
    decimal lat
    decimal lng
    int elevation_m
    enum kind "start|end|via|poi_link"
  }

  pois {
    bigint id PK
    bigint route_id FK
    json name
    varchar kind
    decimal lat
    decimal lng
    text notes
    decimal score
    varchar score_source
    date score_date
    decimal avg_yuan
  }

  users {
    bigint id PK
    varbinary email_ciphertext
    binary email_iv
    char email_hash UK
    varbinary display_name_ciphertext
    binary display_name_iv
    varchar password_hash "nullable"
    datetime email_verified_at "nullable"
    enum role "admin|user"
    datetime created_at
  }

  user_identities {
    bigint id PK
    bigint user_id FK
    enum provider "email|google|facebook|instagram|meta"
    varchar provider_subject
    datetime created_at
  }

  email_challenges {
    bigint id PK
    char email_hash
    char token_hash UK
    enum purpose "signup|login"
    datetime expires_at
    datetime consumed_at "nullable"
    datetime created_at
  }

  refresh_tokens {
    bigint id PK
    bigint user_id FK
    char token_hash UK
    datetime expires_at
    datetime revoked_at "nullable"
    datetime created_at
    varchar user_agent "nullable"
  }
```

`email_challenges` is **not** FK to `users`: a magic link can exist before the user row. Lookup is `email_hash`.

`schema_migrations` is a runner table only — omit from the product ERD.

## Relationships

| Parent | Child | Cardinality | On delete |
| --- | --- | --- | --- |
| `regions` | `cities` | 1:N | restrict |
| `cities` | `routes` | 1:N | restrict |
| `routes` | `waypoints` | 1:N | cascade |
| `routes` | `pois` | 1:N | cascade |
| `users` | `user_identities` | 1:N | cascade |
| `users` | `refresh_tokens` | 1:N | cascade |

## Uniques and indexes

- `UNIQUE(regions.slug)`
- `UNIQUE(cities.region_id, cities.slug)`
- `UNIQUE(routes.slug)`
- `INDEX(routes.city_id, status, difficulty)`
- `UNIQUE(waypoints.route_id, seq)`
- `INDEX(pois.route_id, kind)`
- `UNIQUE(users.email_hash)`
- `UNIQUE(user_identities.provider, provider_subject)`
- `UNIQUE(email_challenges.token_hash)`
- `UNIQUE(refresh_tokens.token_hash)`
- `INDEX(refresh_tokens.user_id, expires_at)`

## Enums

| Column | Values |
| --- | --- |
| `regions.default_map_provider` | `gaode`, `tianditu`, `google`, `osm` |
| `routes.difficulty` | `easy`, `moderate`, `hard`, `expert` |
| `routes.status` | `draft`, `published` |
| `waypoints.kind` | `start`, `end`, `via`, `poi_link` |
| `users.role` | `admin`, `user` |
| `user_identities.provider` | `email`, `google`, `facebook`, `instagram`, `meta` |
| `email_challenges.purpose` | `signup`, `login` |

POI `kind` is `VARCHAR` aligned with `@cts/shared` `PoiKindZ` (`food`, `sight`, `support_*`, `metro`, …).

## Out of Phase 1 (do not add yet)

`user_tracks`, Strava/Garmin import, favourites, live 救助, planner sessions.

## Apply

```bash
npm run db:up
npm run db:migrate
```

If an older `001_init.sql` already ran: `docker compose down -v` first.
