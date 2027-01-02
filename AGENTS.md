# AGENTS.md — rules for Muse Code / Desktop AI / other coding agents

Read before any code change. Product truth: `docs/product/`. Architecture: `docs/design/cycling-travel-system-architecture.md`.  
Branching: **`CONTRIBUTING.md`** (never commit on `main`).

## Branching (mandatory)

1. **Never commit or push directly to `main`.**
2. Before any edit: `git checkout main && git pull && git checkout -b <type>/<short-description>`.
3. Push the branch and open a **Pull Request** into `main`. Owner merges.
4. If you discover you are on `main` with local changes: move them to a new branch before committing (`git checkout -b …`).

Applies to Owner agents, Wan’s Meta Muse, Muse Code, and every other coding agent.

## Roles

- **Wan + Meta Muse:** product ideas + `content/routes/**` + `docs/product/**` on a **branch** + PR. Owner merges.
- **Owner + coding agent:** implement `apps/**`, `packages/**` on a **branch** + PR; may touch `infra/**` only when Owner asks.
- **Native apps:** `apps/mobile/` is **reserved** (Expo/RN later). Do not build iOS/Android in Phase 1 unless Owner asks.

## Do

1. Prefer TypeScript. Shared types/Zod live in `packages/shared`.
2. Domain data goes through **`apps/api`** (`/api/v1/...`). **No Next.js Route Handlers for domain data.** SQL via `mysql2` placeholders + Zod only. JSON errors: `{ error: { code, message, requestGuid } }`. Echo `X-Request-Guid`. See `docs/design/api-security-and-errors.md`.
3. Phase 1 route writes: **Git `content/routes/` only** (`.md` + sibling `.gpx`/`.geojson`). Seed upserts by slug.
4. Maps: mainland **Gaode / Tianditu**; HK/TW/JP prefer **Google Maps**; never Google as mainland basemap. Store WGS-84; convert for GCJ-02 display.
5. Food POIs: Dianping **&lt; 4.1 → do not recommend**; always show source + date or 「未查到」.
6. Update `handoff.md` when finishing a work slice (on the same feature branch).
7. UI chrome: ZH + EN; agent-facing docs for Wan may be 繁體中文.

## Do not

- Commit or push to **`main`**.
- Commit secrets, real `.env`, map keys, AWS keys, `PII_ENCRYPTION_KEY`, `EMAIL_HASH_PEPPER`.
- Change `infra/**`, production workflows, or auth crypto without Owner request.
- Invent ratings, prices, popularity, or photo provenance.
- Use waypoints alone as the cycling track — published routes need dense `track_geojson` / GPX.
- Implement live rider rescue, point-to-point planner, or Strava sync in Phase 1 unless Owner expands scope (see `wan-content-requirements.md` phases).

## Preview

See `docs/runbooks/preview-for-wan.md` and `docs/runbooks/local-dev.md`.

## Auth (v1)

- Access: `Authorization: Bearer` (client memory). SSR remains anonymous.
- Refresh: httpOnly cookie on **API host only**; require `X-Requested-With: fetch` on refresh/logout.
- Email/display name: AES-256-CBC + IV in DB (`packages/db` only). Support search uses `email_hash`. Email signup is passwordless (magic link). Social identities: `user_identities`. See `docs/product/auth-pii.md`.
