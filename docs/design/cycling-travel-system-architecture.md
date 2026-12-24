# Cycling Travel System — Greenfield Architecture Design

| Field | Value |
| --- | --- |
| **Document** | Cycling Travel System — Greenfield Architecture |
| **Author** | TBD (Owner) |
| **Date** | 2026-12-16 |
| **Status** | Approved — merged Muse/Wan product + monorepo scaffold (2026-12-16) |
| **Repo** | https://github.com/codemachine001/cycling_travel_system.git |
| **Workspace** | `D:\web_project\src\myprj\trips\repo` (empty `main`, no commits) |

---

## Overview

This document defines the greenfield architecture for a **Cycling Travel System**: a mobile-friendly website and Node.js API that lets travelers browse bicycle routes, starting with **Shenzhen and Hong Kong**, then expanding across China and internationally. The product must be buildable by a small team where the owner knows Node.js, MySQL, and AWS, and a non-IT collaborator contributes **product ideas and curated route content** primarily with **Meta Muse** (consumer Muse agent on a Muse Secure VM). The owner (optionally with **Muse Code** under supervision) owns application code, infra, and merges. The repository must be **AI-agent-friendly**: predictable monorepo layout, Markdown product specs, and clear `AGENTS.md` / Muse instructions.

**Recommended solution:** a TypeScript monorepo with **Next.js** (`apps/web`), **Express + TypeScript** API (`apps/api`), **MySQL on Amazon RDS** (private subnet) in **`ap-southeast-1` (Singapore)**, maps via **Leaflet** (OSM/CARTO/Tianditu), **AMap** (Gaode), and **optional Google Maps** (HK/intl only—never mainland basemap), **JWT auth** (Bearer in client memory + refresh cookie on the API host; **anonymous SSR** in v1), **AWS CDK** wrapping **ECS Express Mode** with **public-subnet API tasks** (internet-facing ALB, **no NAT**) and **Amplify Hosting**, plus **GitHub Actions**. Phase 1 content is **Git-authored** (`*.md` + sibling **GPX/GeoJSON**) via idempotent seed. Friend drafts (Meta Muse); **owner merges**. User fitness import/export and personal travel maps are **Phase 2+ reserved**.

---

## Background & Motivation

### Current state

- Empty GitHub repository; no application code, infra, or CI yet.
- Geographic priority: Shenzhen + Hong Kong first; extensible region/city model required.
- Collaboration constraint: one technical owner (Node/MySQL/AWS) + one non-IT friend driving **ideas and content** via Meta Muse (not expected to operate Muse Code / infra alone).

### Pain points this design addresses

1. **Empty repo risk** — Without a locked layout, Muse and humans will invent conflicting folder structures.
2. **China/HK map reality** — Default OpenStreetMap tiles are often unreachable or non-compliant in mainland China; GCJ-02 vs WGS-84 offset matters; Hong Kong and international regions have different constraints.
3. **Ops skill gap** — Owner is not a professional front-end or server-ops engineer; infra must be IaC + CI-driven with minimal console clicking (**ECS Express Mode** over hand-rolled ALB/ECS).
4. **AI collaboration** — Clear swimlanes: friend + Meta Muse → content/specs; owner → code/infra/PRs.

### Why now

Phase 1 is a content + browse MVP (routes, dense track geometry, maps, difficulty, POIs). Delaying architecture decisions until after ad-hoc scaffolding would make Muse-generated UI and later multi-city expansion expensive to unwind.

---

## Goals & Non-Goals

### Goals (v1)

- Browse cycling routes filtered by **region/city** (Shenzhen, Hong Kong).
- Route detail: distance, difficulty, elevation summary, **track geometry (LineString)**, labeled waypoints/POIs, interactive map.
- **Map-first UX foundation:** layers for route + food + sights + support + metro markers (live rescue later).
- **Road classification** on curated tracks; **food policy** (Dianping &lt; 4.1 not recommended); attraction fields (distance, worth, street view links).
- **Curated route GPX download** (TCX/KML + point-to-point planner in Phase 1.5/2).
- Seed data + Markdown/GPX content workflow so Wan + Meta Muse can add routes without writing SQL by hand.
- Extensible **region → city → route** model for later China cities and other countries.
- Mobile-friendly web (responsive Next.js) with **ZH + EN UI chrome** and bilingual route summaries in seed content.
- Deployable **dev** and **prod** environments on AWS (`infra/` CDK) with GitHub Actions CI/CD.
- Repo conventions optimized for Muse/AI agents (`AGENTS.md`, `docs/product/*`, `docs/runbooks/*`).
- **`apps/mobile` reserved** for future Apple + Android (Expo/RN); same API contracts.

### Non-goals (v1)

- Building native iOS/Android apps in Phase 1 (**folder reserved** at `apps/mobile`; implement Phase 2+).
- Real-time GPS tracking, live location sharing, social feeds, or **live rider rescue** (rescue UX reserved Phase 2+).
- Booking, payments, marketplace, or insurance.
- Full CMS admin UI or **in-app route CRUD** (Phase 1 writes go through Git `content/` + seed only; richer CMS / API writes are Phase 2).
- Point-to-point routing engine (leisure/shortest/avoid arterial), interactive SZ metro map, border↔metro matrices, Huolala exit flows — **Phase 1.5/2** (see `docs/product/wan-content-requirements.md`).
- Multi-region active-active or multi-account AWS org complexity.
- User-generated route editing at scale (moderation, spam) — v1 content is curated.
- Friend operating Muse Code against `infra/`, auth, or production secrets.
- **Sport-watch / fitness-app sync:** Garmin (or similar) **device export**, and **import** of GPS tracks from Strava, RunKeeper, Garmin, etc. into a personal user library with shareable travel maps + **home endpoint privacy crop** — **reserved for Phase 2+**, not Phase 1 MVP.

**Alignment with stated non-goals:** Phase 1 stays curated Git content + browse. Earlier soft push for authenticated API content writes remains **withdrawn for Phase 1**. User-imported tracks and device integrations are **explicitly reserved** (see Roadmap / Data Model notes), not cancelled.

---

## Key Decisions

| Decision | Choice | Rationale |
| --- | --- | --- |
| Language / runtime | **TypeScript everywhere** (web + API + CDK) | Matches owner Node experience; one language for agents; shared types package. |
| API framework | **Express + TypeScript** (not NestJS for v1) | Lower ceremony; easier for agents; owner already knows Express-style Node. NestJS optional later if modules grow. |
| Web framework | **Next.js (App Router)** on Amplify | SSR/SSG for SEO of route pages; React ecosystem; Amplify Hosting friendly. Domain data **not** via Next Route Handlers. |
| Database | **MySQL 8 on Amazon RDS** (private) | Matches owner skills; relational model fits regions/routes/waypoints/tracks. |
| Monorepo tool | **npm workspaces + Turborepo** | Simple, widely documented; Amplify app root `apps/web` + root `npm ci`. |
| Auth transport (v1) | **Bearer access JWT** + **refresh token in httpOnly cookie on API host only** | Amplify web and ALB API are different sites; Bearer avoids putting access tokens in cross-site cookies. Refresh cookie uses `Secure; HttpOnly; SameSite=None; Path=/api/v1/auth`. CORS allows the web origin with `credentials: true`. |
| Refresh revocation | **`refresh_tokens` table** (hashed token, expiry, revoke) | Enables logout, password-change kill, admin lockout; rotate on each refresh. |
| AWS region | **`ap-southeast-1` (Singapore)** for scaffold/dev/prod v1 | Settled 2026-12-16; primary region **may change later**—keep region parameterized in CDK. |
| Maps | **Gaode/Tianditu** (mainland) + **Google Maps preferred** (HK / Taiwan / Japan) + Leaflet OSM fallback | Per Wan matrix; Google **never** as mainland China basemap; SZ without mainland keys → disclaimer. |
| Collaboration | **Friend (+ Meta Muse) drafts; owner merges** | No friend merge rights required; owner owns GitHub merges and AWS. |
| Curated vs user tracks | Phase 1 **Git curated routes** stay separate from future **user_tracks** imports | Do not conflate seed content with personal GPS library (Phase 2+). |
| Images (MVP) | **git / `apps/web/public` (or content assets in repo)** | S3 pre-signed uploads later if needed. |
| Coordinates | Store **WGS-84** in DB; convert at display for GCJ-02 | Shared helpers + unit tests; used by Leaflet and AMap paths. |
| Route geometry | **`track_geojson` LineString only** (required for published) + waypoints/POIs | Dense tracks from sibling GPX/GeoJSON at seed; no MultiLineString in v1. |
| API hosting | **ECS Express Mode (Fargate + internet-facing ALB) via CDK** | App Runner closed to new customers (2026). **v1 topology:** Express Mode in **public subnets** with task public IPs + tight SGs (internet-facing ALB); RDS private in same VPC; **no NAT**. Private-subnet tasks are Phase 2+ (they force internal ALB and/or NAT under current Express Mode rules). |
| Track authoring | **Metadata Markdown + sibling `.gpx` / `.geojson`**; seed converts to `track_geojson` | Friend/Meta Muse must not hand-type dense coordinates; published routes require a track file or pre-converted GeoJSON. |
| Web hosting | **AWS Amplify Hosting** for Next.js | Lowest ops; monorepo via `AMPLIFY_MONOREPO_APP_ROOT` / `amplify.yml`. Fallback later: OpenNext on CloudFront. |
| IaC | **AWS CDK in TypeScript** (`infra/`) | Same language; thin stacks around Express Mode + RDS networking—not a large custom ECS module set on day one. |
| CI/CD | **GitHub Actions** + OIDC to AWS | Native to GitHub; no long-lived access keys. |
| Content authoring | **Git `content/routes/` only**; Markdown + sibling GPX/GeoJSON; seed upserts by slug | Prevents dual source-of-truth; Muse-viable dense tracks; API route writes deferred to Phase 2. |
| Prod reseed | **`ENABLE_ADMIN_RESEED=false` in prod**; seed via CI/deploy job only | Avoids accidental overwrite from a live admin button. |
| City identity | **`UNIQUE(region_id, slug)`** | Avoids Phase 2 collisions on common city names. |
| i18n (Phase 1) | **ZH + EN UI dictionary + bilingual fields in content** | SZ/HK audiences expect Chinese early; full locale routing can wait. |
| Environments | **dev** + **prod** | Two envs keep cost and cognitive load low. |

---

## Proposed Design

### High-level architecture

```mermaid
flowchart TB
  subgraph Clients
    Browser[Mobile / Desktop Browser]
  end

  subgraph AWS["AWS account (dev or prod)"]
    subgraph Edge
      Amplify["Amplify Hosting - Next.js apps/web"]
    end

    subgraph Compute
      ALB["Internet-facing ALB - Express Mode"]
      API["ECS Fargate tasks in PUBLIC subnets + public IPs"]
    end

    subgraph Network
      PublicSubnets["Public subnets: ALB + API tasks"]
      PrivateSubnets["Private subnets: RDS only v1"]
    end

    subgraph Data
      RDS[("RDS MySQL 8 - not publicly accessible")]
      S3[S3 - optional archived GPX copies]
      SM[Secrets Manager]
    end

    subgraph Obs
      CW[CloudWatch Logs + Metrics + Alarms]
    end
  end

  subgraph External
    TilesHK[Tile CDN - OSM/CARTO or optional Google Maps]
    TilesCN[Mainland - Gaode and/or Tianditu]
    GH[GitHub Actions OIDC]
  end

  Browser -->|"pages (anonymous SSR OK)"| Amplify
  Browser -->|"REST /api/v1 + Bearer; refresh cookie on API host"| ALB
  Amplify -->|"anonymous SSR fetch to API (no Bearer in v1)"| ALB
  ALB --> API
  API --> PublicSubnets
  RDS --> PrivateSubnets
  API -->|"SG: task SG only → 3306"| RDS
  API --> S3
  API --> SM
  Browser --> TilesHK
  Browser --> TilesCN
  API --> CW
  Amplify --> CW
  GH -->|deploy web| Amplify
  GH -->|ECR + Express Mode service| API
```

### Network & data plane (v1) — locked Express Mode topology

**Default (Phase 1):**

| Tier | Placement | Notes |
| --- | --- | --- |
| ALB | Public subnets | **Internet-facing** (Express Mode with custom public subnets) |
| API tasks | **Public subnets** with `assignPublicIp` | Pull ECR / call AWS APIs without NAT; ingress **only from ALB SG** on the app port |
| RDS | **Private subnets**, same VPC | `publiclyAccessible: false`; inbound **3306 only from API task SG** |
| NAT Gateway | **Not used in v1** | Matches cost table $0 NAT target |

**Why not private ECS tasks in v1:** Current ECS Express Mode behavior places an **internal** ALB when the service uses **private** subnets, and private tasks typically need **NAT** (or equivalent) for egress—either breaks public Browser→API or blows the no-NAT budget. **Private tasks are Phase 2+** (accept NAT or leave Express Mode for a custom service shape).

- **ECS tasks:** task role for Secrets Manager + S3; execution role for ECR/logs; egress to RDS SG + HTTPS to AWS APIs/ECR.
- **Migrations:** one-off ECS task in the same public subnets (or GitHub Actions via SSM/bastion into the VPC). No public RDS.
- **Secrets:** `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, map keys in Secrets Manager / Amplify env.
- **PR-010 checklist:** verify against current Express Mode docs that custom **public** subnets → internet-facing ALB + public IPs before coding a fallback.

### Request flow (route detail + auth refresh)

```mermaid
sequenceDiagram
  actor U as User
  participant W as Next.js (Amplify)
  participant A as API (Express Mode / Fargate)
  participant DB as RDS MySQL
  participant M as Map tiles (browser)

  U->>W: GET /routes/sz-bay-trail
  W->>A: GET /api/v1/routes/sz-bay-trail
  A->>DB: SELECT route, track_geojson, waypoints, pois
  DB-->>A: rows
  A-->>W: JSON RouteDetail
  W-->>U: HTML + hydrated map
  U->>M: Load basemap (provider by region + key availability)

  Note over U,A: Authenticated calls
  U->>A: API request Authorization Bearer access_jwt
  U->>A: POST /api/v1/auth/refresh (refresh cookie + X-Requested-With: fetch)
  A->>DB: lookup refresh_tokens hash, rotate
  A-->>U: new access JWT (+ Set-Cookie rotated refresh)
  Note over W,A: v1 SSR stays anonymous; Bearer only on client after login
```

### Monorepo folder layout

```text
cycling_travel_system/
├── AGENTS.md                 # Primary instructions for Meta Muse / Muse Code / humans
├── amplify.yml               # Amplify monorepo build (appRoot: apps/web)
├── README.md
├── package.json              # npm workspaces root
├── turbo.json
├── .nvmrc / .node-version    # pin Node LTS (e.g. 22)
├── .github/
│   └── workflows/
│       ├── ci.yml            # lint, typecheck, unit tests, web build filter
│       ├── deploy-web.yml
│       └── deploy-api.yml
├── apps/
│   ├── web/                  # Next.js App Router
│   │   ├── app/              # pages only — NO domain Route Handlers
│   │   ├── components/
│   │   ├── lib/              # API client (Bearer), map provider switch, i18n dict
│   │   ├── README.md
│   │   └── package.json
│   └── api/                  # Express + TypeScript
│       ├── src/
│       │   ├── index.ts
│       │   ├── routes/
│       │   ├── middleware/   # cors, rateLimit, auth
│       │   ├── services/
│       │   └── db/
│       ├── Dockerfile
│       └── package.json
├── packages/
│   ├── shared/               # Zod schemas, DTO types, geo helpers (WGS84↔GCJ-02)
│   ├── db/                   # MySQL SQL migrations + runner (mysql2-based)
│   └── config/               # eslint, tsconfig bases
├── content/
│   ├── routes/               # ONLY Phase 1 write path: *.md + sibling *.gpx|*.geojson
│   │   ├── shenzhen/
│   │   └── hong-kong/
│   └── README.md
├── docs/
│   ├── product/
│   │   ├── vision.md
│   │   ├── personas.md
│   │   ├── features-v1.md
│   │   ├── regions-roadmap.md
│   │   └── idea-intake.md
│   ├── architecture/
│   └── runbooks/
│       ├── local-dev.md
│       ├── deploy.md
│       └── muse-content-workflow.md
├── infra/                    # AWS CDK (TypeScript) — Express Mode + RDS + IAM/OIDC
│   ├── bin/
│   ├── lib/
│   │   ├── network-stack.ts  # VPC, subnets, SGs
│   │   ├── data-stack.ts     # RDS, secrets
│   │   ├── api-stack.ts      # ECR + ECS Express Mode service
│   │   └── web-stack.ts      # Amplify app / IAM for hosting
│   └── package.json
├── scripts/
│   ├── seed-from-content.ts  # content/ → MySQL (idempotent upsert by slug)
│   └── smoke-test.sh         # healthz + one seeded route + web URL
└── docker-compose.yml        # local MySQL (+ optional Adminer)
```

### Component responsibilities

| Component | Responsibility |
| --- | --- |
| `apps/web` | Route list/detail UI, map rendering, ZH/EN chrome, mobile layout; calls Express API only |
| `apps/api` | REST API, JWT auth, **read** content queries, deploy-time seed trigger (not public CMS writes in v1) |
| `packages/shared` | Zod validators, track GeoJSON types, WGS84↔GCJ-02 helpers + tests |
| `packages/db` | Versioned **MySQL** migrations executed with `mysql2` (not Postgres tooling) |
| `content/routes` | **Authoritative** curated route definitions for Phase 1 |
| `infra` | VPC, private RDS, ECS Express Mode, Amplify/IAM, secrets, log groups |
| `AGENTS.md` + runbooks | Collaboration contract; Muse Code forbidden paths |

### Amplify + Turborepo monorepo build

Commit `amplify.yml` at repo root (and/or set console env `AMPLIFY_MONOREPO_APP_ROOT=apps/web`). Pin `apps/web/package.json` **`"name": "web"`** so `--filter=web` matches.

```yaml
version: 1
applications:
  - appRoot: apps/web
    frontend:
      phases:
        preBuild:
          commands:
            - cd ../..
            - npm ci
        build:
          commands:
            - npx turbo build --filter=web
      # Artifact block is illustrative for monorepo install/build only.
      # Amplify Hosting Next.js SSR/compute often auto-packages `.next` output;
      # validate artifacts / compute settings against current Amplify Next.js docs in PR-011.
      # Do not treat baseDirectory: .next as gospel for SSR compute without smoke proof.
      artifacts:
        baseDirectory: .next
        files:
          - "**/*"
      cache:
        paths:
          - ../../node_modules/**/*
```

**CI parity:** `ci.yml` must run the same `npm ci` + `turbo build --filter=web`. **PR-011 gate:** mandatory dev smoke (page load + API) proves Hosting packaging; adjust `amplify.yml` if compute SSR differs from the sketch. **Risk:** workspace linking fails if `packages/shared` is not declared on `apps/web`—no implicit-hoisting reliance.

### Maps strategy (China / HK constraints)

**Facts to design around:**

- Leaflet itself works in China; **tile reachability and map licensing** are the constraints.
- OpenStreetMap / many offshore tile hosts are **blocked or unreliable** in mainland China.
- Public mainland map services generally require **GCJ-02**; WGS-84 points appear offset on Gaode/Baidu-style tiles.
- Mapbox China worldview is **not** treated as an approved sole mainland solution.
- Hong Kong and international viewers can use WGS-84 + OSM/CARTO freely.
- ICP / surveying qualification for mainland public map products remains a **legal launch gate** (Open Questions + PR-012 checklist)—not solved by code alone.

**Phase 1 map acceptance criteria**

| Region | Behavior |
| --- | --- |
| Hong Kong / international | OSM or CARTO (Leaflet) by default; **optional Google Maps** where legally/technically appropriate (browser key + ToS). WGS-84 as stored. |
| Shenzhen (mainland) | **Gaode and/or Tianditu** as first-class options when keys are configured (GCJ-02 display conversion). **Never use Google Maps as the mainland China tile/path.** **If no mainland keys:** “地图暂不可用 / Map unavailable for mainland tiles” disclaimer—**do not** fall back to silently offset-wrong OSM (or Google) for SZ. |

**Map engine split (locked for implementers):**

| Provider | Renderer | Notes |
| --- | --- | --- |
| OSM / CARTO (HK, intl) | **Leaflet** (`L.map` + raster tiles) | Default HK/intl path |
| Google Maps (optional HK/intl) | **Google Maps JS** component (or official Leaflet plugin only if licensed) | Reserved optional path; **not** for mainland China basemap |
| Tianditu (mainland, first-class) | **Leaflet** + documented TMS/XYZ layer | First-class mainland option |
| Gaode (mainland, first-class) | **Dedicated AMap JS API React component** | Key + **securityJsCode**; unofficial Gaode XYZ out of scope |

`pickProvider()` selects among these; all share `packages/shared` projection helpers and WGS-84 GeoJSON (GCJ-02 before Gaode/Tianditu draw as required).

Env vars:

- `NEXT_PUBLIC_GAODE_KEY`, `NEXT_PUBLIC_GAODE_SECURITY_JS_CODE`
- `NEXT_PUBLIC_TIANDITU_KEY`
- `NEXT_PUBLIC_GOOGLE_MAPS_KEY` (optional; HK/intl only)
- `NEXT_PUBLIC_MAP_PROVIDER_FORCE` (optional override for debugging)

**Conversion:** implement `wgs84ToGcj02` / `gcj02ToWgs84` in `packages/shared` using a well-known algorithm (out-of-China no-op + in-China offset formulas), with **unit tests** on published reference pairs. Do not invent a one-off transform inside a React component.

**Geometry (v1):**

- Persist **WGS-84** `track_geojson` as a **single `LineString` only** (no `MultiLineString` in v1). If a trail has gaps/ferry segments, **merge or connect at seed time** into one LineString (document gaps in Markdown notes / POIs).
- Waypoints/POIs are labeled markers only—not a substitute for the track.
- **Authoring:** see Content source of truth — sibling GPX/GeoJSON preferred; inline coordinates only for tiny drafts.

### Auth model (v1) — locked transport

| Token | Transport | Lifetime | Storage |
| --- | --- | --- | --- |
| Access | `Authorization: Bearer <jwt>` | ~15 minutes | **Client memory only** after login. **v1 SSR is anonymous**—RSC/SSR must not attach Bearer (Amplify server cannot read the API-host refresh cookie). Authenticated UX is **client-only** until Phase 2 BFF. |
| Refresh | httpOnly cookie on **API host** (`Secure; SameSite=None; Path=/api/v1/auth`) | ~7 days | Browser cookie jar for API domain only; server stores **hash** in `refresh_tokens` |

**CORS (API):** `Access-Control-Allow-Origin: https://<amplify-or-custom-web-host>` (explicit, never `*`), `Allow-Credentials: true`, allow headers `Authorization`, `Content-Type`, **`X-Requested-With`**.

**CSRF (required in v1):** `POST /api/v1/auth/refresh` and `POST /api/v1/auth/logout` **must** require header `X-Requested-With: fetch` (or equivalent non-simple custom header) so cross-site form posts cannot trigger credentialed cookie refresh/logout. Document in `AGENTS.md` and implement in PR-005.

**Why not access token cookie on API host alone:** every XHR would need credentials and broader CSRF surface; Bearer for access keeps browse/SSR simple. **Why not BFF in v1:** would require Next auth Route Handlers; deferred to Phase 2 if SSR-authenticated pages become required.

**Endpoints (passwordless email + social — see `docs/product/auth-pii.md`):** `POST /auth/email/start`, `POST /auth/email/verify`, `GET /auth/oauth/:provider/start`, OAuth callback, `POST /auth/refresh`, `POST /auth/logout`, `GET /me`. Password is **not** required for email signup.

**Roles:** `user` | `contributor` | `admin`. In Phase 1, roles do **not** unlock route CRUD; Muse content path remains **PR to `content/`**.

**Rate limits:** from the first public API PR—especially `POST /auth/login` and `/auth/register`.

### Content source of truth (Phase 1) — locked

```text
Authoritative Git tree:
  content/routes/<city>/<slug>.md          # metadata, waypoints, summaries
  content/routes/<city>/<slug>.gpx         # preferred dense track (or .geojson)
                 → scripts/seed-from-content.ts → MySQL track_geojson
Not in Phase 1: POST/PATCH /api/v1/routes from browsers or Muse
```

**Authoring path (friend + Meta Muse):**

1. Fill Markdown metadata + waypoint table (no need to paste hundreds of coordinates).
2. Attach a **sibling** `<slug>.gpx` (export from bike computer / Strava / Google Earth / mapping app) **or** `<slug>.geojson` LineString.
3. Owner runs `npm run seed`; importer converts GPX/GeoJSON → WGS-84 `track_geojson` LineString and upserts DB.
4. **`status: published`** requires a resolvable track file (or explicit inline `trackGeojson` with ≥2 positions that the owner accepts as complete). Sparse/incomplete tracks may ship only as **`status: draft`** (not listed publicly).
5. Optional: CI may copy original GPX to S3 for archive; Git remains source of truth—**no live API uploads** in Phase 1.

- Seed is **idempotent upsert** keyed by route/city/region **slug** (city slug scoped by region).
- **Reseed overwrites** DB rows for slugs present in content (waypoints/pois/track replaced to match files). Document in `content/routes/README.md` and `muse-content-workflow.md`.
- `POST /api/v1/admin/reseed` may exist for **dev only**; prod `ENABLE_ADMIN_RESEED=false`; production seed via CI/deploy after merge to `main`.
- Phase 2 may introduce API drafts that seed **never** touches; not built now.

### Local development

- `docker-compose.yml` runs MySQL 8 on `localhost:3306`.
- `npm run dev` via Turborepo starts `apps/api` and `apps/web`.
- `.env.example` documents `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `NEXT_PUBLIC_API_BASE_URL`, `WEB_ORIGIN`, map keys, `ENABLE_ADMIN_RESEED`.
- Seed: `npm run seed` imports `content/routes/**`.

**Expected v1 load:** hundreds to low thousands MAU; API p95 &lt; 300 ms for route detail on warm tasks; RDS `db.t4g.micro` or `small`; metadata + images &lt; 5 GB initially.

### Order-of-magnitude monthly cost (dev + prod)

| Component | Dev (approx.) | Prod (approx.) | Notes |
| --- | --- | --- | --- |
| RDS MySQL `t4g.micro` | $10–15 | $15–25 | Single-AZ v1 |
| ECS Fargate 0.25 vCPU / 0.5 GB × 1 | $5–10 | $10–20 | Express Mode task |
| ALB (included/associated with Express Mode) | $15–25 | $15–25 | Often dominant fixed cost |
| Amplify Hosting | $0–5 | $5–15 | Build minutes + hosting |
| Secrets Manager + ECR + Logs | $2–5 | $3–8 | |
| NAT Gateway | **$0** | **$0** | v1 public-subnet tasks; no NAT (private tasks = Phase 2) |
| **Rough total** | **~$35–60** | **~$50–90** | Before traffic egress / map vendor fees |

Prefer Express Mode **public-subnet** tasks + private RDS + no NAT so the ALB+compute bill stays predictable.

---

## API / Interface Changes

Greenfield REST API under `/api/v1` on the **API host**. JSON only. Validation via Zod (`packages/shared`).

**Web rule:** `apps/web` must set `NEXT_PUBLIC_API_BASE_URL` to the API origin. **No Next.js Route Handlers for domain data** (regions, routes, auth business logic). Exception only if a future ADR adopts an auth BFF.

### Public (anonymous)

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/v1/healthz` | Liveness (process up; **no DB**)—ALB health check target |
| GET | `/api/v1/readyz` | Readiness (DB ping); do not use alone as unauthenticated heavy probe without rate limits |
| GET | `/api/v1/regions` | List regions |
| GET | `/api/v1/regions/:regionSlug/cities` | Cities in region (`UNIQUE(region_id, slug)`) |
| GET | `/api/v1/routes` | Filter: `region`, `city`, `difficulty`, `q`, `page`, `pageSize` |
| GET | `/api/v1/routes/:slug` | Detail + `trackGeojson` + waypoints + POIs |
| GET | `/api/v1/routes/:slug/geojson` | FeatureCollection of track (+ optional waypoints) |

### Auth

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | Create user (rate limited) |
| POST | `/api/v1/auth/login` | Access JWT in body + Set-Cookie refresh |
| POST | `/api/v1/auth/refresh` | Cookie refresh → new access + rotation |
| POST | `/api/v1/auth/logout` | Revoke refresh + clear cookie |
| GET | `/api/v1/me` | Current user (Bearer) |

### Phase 1 admin (deploy/dev only)

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/v1/admin/reseed` | Dev only when `ENABLE_ADMIN_RESEED=true`; **disabled in prod** |

Phase 2 (out of v1 scope / not in PR Plan v1): `POST/PATCH /api/v1/routes` for CMS drafts.

### Future API (Phase 2+ reserved — do not implement in v1 PRs)

| Method | Path (illustrative) | Description |
| --- | --- | --- |
| POST | `/api/v1/me/tracks/import` | Import GPX/FIT from user upload or linked fitness apps (Strava, RunKeeper, Garmin, etc.) into **user library** |
| GET | `/api/v1/me/tracks` | List personal imported tracks |
| GET | `/api/v1/me/tracks/:id` | Personal track detail + GeoJSON for shareable travel map |
| POST | `/api/v1/me/tracks/:id/share` | Create share link / public personal travel map |
| GET | `/api/v1/me/tracks/:id/export` | Export for sport devices/ecosystems (e.g. Garmin / GPX download) |

These operate on **`user_tracks`**, never on curated `content/routes` seed rows.

### Example: route detail response

```json
{
  "slug": "sz-bay-trail",
  "title": { "zh": "深圳湾海岸骑行道", "en": "Shenzhen Bay Coastal Trail" },
  "citySlug": "shenzhen",
  "regionSlug": "guangdong",
  "countryCode": "CN",
  "distanceKm": 12.4,
  "difficulty": "easy",
  "elevation": { "gainM": 80, "lossM": 80, "minM": 2, "maxM": 25 },
  "summary": {
    "zh": "平坦海滨骑行，可见城市天际线。",
    "en": "Flat waterfront ride with skyline views."
  },
  "trackGeojson": {
    "type": "LineString",
    "coordinates": [[113.9700, 22.5200], [113.9750, 22.5220], [113.9900, 22.5300]]
  },
  "waypoints": [
    { "seq": 1, "name": { "zh": "海岸公园起点", "en": "Coastal Park Start" }, "lat": 22.52, "lng": 113.97, "kind": "start" }
  ],
  "pois": [
    { "name": { "zh": "租车点", "en": "Bike rental" }, "lat": 22.521, "lng": 113.971, "kind": "service" }
  ],
  "map": { "defaultProviderHint": "gaode", "bounds": [[22.50, 113.95], [22.54, 114.00]] }
}
```

### Shared contract (critical for Muse)

```ts
// packages/shared/src/route.ts (sketch)
import { z } from "zod";

export const DifficultyZ = z.enum(["easy", "moderate", "hard", "expert"]);
export const LocalizedStringZ = z.object({
  zh: z.string().min(1),
  en: z.string().min(1),
});

export const WaypointZ = z.object({
  seq: z.number().int().nonnegative(),
  name: LocalizedStringZ,
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  kind: z.enum(["start", "end", "via", "poi_link"]).default("via"),
  elevationM: z.number().optional(),
});

// v1: LineString only — seed merges multi-segment GPX into one LineString
export const TrackGeojsonZ = z.object({
  type: z.literal("LineString"),
  coordinates: z
    .array(z.tuple([z.number(), z.number()])) // [lng, lat] WGS-84
    .min(2),
});

export const RouteContentZ = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: LocalizedStringZ,
  regionSlug: z.string(),
  citySlug: z.string(),
  distanceKm: z.number().positive(),
  difficulty: DifficultyZ,
  summary: LocalizedStringZ,
  elevation: z
    .object({
      gainM: z.number(),
      lossM: z.number(),
      minM: z.number().optional(),
      maxM: z.number().optional(),
    })
    .optional(),
  trackGeojson: TrackGeojsonZ,
  waypoints: z.array(WaypointZ).min(2),
});
```

---

## Data Model Changes

### ER diagram

```mermaid
erDiagram
  regions ||--o{ cities : contains
  cities ||--o{ routes : has
  routes ||--o{ waypoints : ordered
  routes ||--o{ pois : has
  users ||--o{ refresh_tokens : has

  regions {
    bigint id PK
    string slug UK
    string name_zh
    string name_en
    string country_code
    string default_map_provider
    boolean is_published
  }

  cities {
    bigint id PK
    bigint region_id FK
    string slug "unique per region"
    string name_zh
    string name_en
    decimal center_lat
    decimal center_lng
    boolean is_published
  }

  routes {
    bigint id PK
    bigint city_id FK
    string slug UK
    json title
    json summary
    enum difficulty
    decimal distance_km
    int elevation_gain_m
    int elevation_loss_m
    int elevation_min_m
    int elevation_max_m
    json track_geojson "LineString WGS-84 only in v1"
    json bounds
    string status "draft|published"
    string content_hash "from Git seed"
    datetime published_at
    datetime created_at
    datetime updated_at
  }

  waypoints {
    bigint id PK
    bigint route_id FK
    int seq
    json name
    decimal lat
    decimal lng
    int elevation_m
    string kind
  }

  pois {
    bigint id PK
    bigint route_id FK
    json name
    string kind
    decimal lat
    decimal lng
    text notes
  }

  users {
    bigint id PK
    blob email_ciphertext
    blob email_iv
    string email_hash UK
    blob display_name_ciphertext
    blob display_name_iv
    string password_hash "nullable"
    datetime email_verified_at "nullable"
    enum role
    datetime created_at
  }

  user_identities {
    bigint id PK
    bigint user_id FK
    enum provider
    string provider_subject
  }

  email_challenges {
    bigint id PK
    string email_hash
    string token_hash UK
    enum purpose
    datetime expires_at
  }

  refresh_tokens {
    bigint id PK
    bigint user_id FK
    string token_hash UK
    datetime expires_at
    datetime revoked_at "nullable"
    datetime created_at
    string user_agent "nullable"
  }
```

### Constraints & indexes

- `UNIQUE(regions.slug)`
- `UNIQUE(cities.region_id, cities.slug)` — **not** global city slug uniqueness
- `UNIQUE(routes.slug)`
- `UNIQUE(waypoints.route_id, seq)`
- `UNIQUE(users.email_hash)`
- `UNIQUE(user_identities.provider, provider_subject)`
- `UNIQUE(refresh_tokens.token_hash)`
- Index `routes(city_id, status, difficulty)`
- Index `refresh_tokens(user_id, expires_at)`

### Reserved for Phase 2+ (no v1 migrations required)

Keep curated Git routes and personal GPS libraries **separate**:

- Future tables such as **`user_tracks`** (owner `user_id`, `track_geojson`, title, visibility, timestamps) and **import provenance** (e.g. `user_track_imports`: source `strava|garmin|runkeeper|gpx_upload|…`, external id, raw artifact URI, imported_at).
- Share tokens / public personal travel-map metadata as needed.
- Do **not** overload Phase 1 `routes` rows for user imports; device export/import features build on this reserved model later.

### Migration strategy

- Versioned SQL under `packages/db/migrations/` (`001_init.sql`, …) applied by a **MySQL-first runner** implemented with **`mysql2`** (ordered `.sql` files + `schema_migrations` table). **Do not** use `node-pg-migrate` or other Postgres-oriented tools.
- Alternatives acceptable later: Knex or Prisma **with MySQL dialect only**—must be documented in `packages/db/README.md` if introduced.
- CI runs migrations against ephemeral MySQL; deploy runs `migrate up` before new task traffic.
- Content seed upserts by slug; `content_hash` detects drift for logging.

---

## Alternatives Considered

### 1) NestJS instead of Express

| | Express + TS | NestJS |
| --- | --- | --- |
| Learning / agent friction | Low | Higher |
| Structure at scale | Manual discipline | Batteries included |
| Owner familiarity | High | Medium |

**Decision:** Express for v1.

### 2) PostgreSQL + PostGIS instead of MySQL

Rejected for v1: owner skill match is MySQL; v1 needs LineString draw + city filters, not heavy spatial SQL. Revisit for “near me” geosearch.

### 3) Cognito instead of JWT

Rejected for v1 complexity; path remains open for social login later.

### 4) Mapbox as sole map vendor

Rejected as sole mainland solution; may appear later for international polish.

### 5) Amplify Gen 2 full-stack instead of separate API + CDK

Rejected as the only backend: owner wants Dockerized Express + RDS. Amplify **Hosting** kept for web.

### 6) Terraform instead of CDK

CDK TypeScript wins on skill match; Terraform fine if team later standardizes on HCL.

### 7) App Runner for API

Closed to new customers (2026). **ECS Express Mode** is the chosen successor path.

### 8) Hand-rolled VPC/ALB/ECS service modules without Express Mode

Gives maximum control but highest ops load. **Rejected for v1 bootstrap**—Express Mode in **public subnets** still yields an internet-facing ALB + Fargate in-account with less CDK surface, while RDS stays private. Full custom ECS only if Express Mode public-subnet behavior regresses (see Open Question / PR-010 checklist)—not as a way to force private tasks without NAT.

### 9) Vercel/Netlify for the web tier

Strong Next.js DX and preview URLs. Rejected as **primary** for v1 to keep **web + API + RDS in one AWS account/billing** and one IAM/OIDC story the owner already knows. Reconsider if Amplify monorepo SSR friction exceeds Vercel cost/ops tradeoff.

### 10) Mostly SSG/ISR route pages + client-only API fetch (minimal SSR)

Viable for a content-heavy catalog and would simplify hosting (even S3+CloudFront for pure static export in extreme cases). **Rejected as the default** because route detail SEO and first paint benefit from SSR/ISR on Amplify; individual pages may still use static generation where data is seed-stable. Hybrid SSG for list pages remains allowed inside Next without changing the API.

### 11) Dual content writers (Git seed + live API CRUD) in Phase 1

Rejected: dual source of truth. API CRUD deferred to Phase 2 with explicit draft provenance.

---

## Security & Privacy Considerations

| Risk | Severity | Mitigation |
| --- | --- | --- |
| Credential stuffing | Medium | bcrypt/argon2; **rate-limit login/register from PR-005**; optional captcha later |
| JWT secret leak | High | Secrets Manager; separate access/refresh secrets; never commit `.env` |
| Refresh theft | Medium | httpOnly Secure cookie; hash at rest; rotation; revoke on logout/password change |
| SQL injection | High | `mysql2` parameterized queries; Zod at boundary |
| XSS via Markdown | Medium | Sanitize on render; CSP on Next.js (**from web MVP onward**, harden in launch PR) |
| CORS misconfig | Medium | Explicit web origin; credentials only because refresh cookie needs them |
| CSRF on cookie refresh/logout | Medium | **Required:** `X-Requested-With: fetch` (or equivalent) on `POST /auth/refresh` and `/auth/logout`; narrow cookie `Path=/api/v1/auth` |
| Next.js shadow APIs | Medium | AGENTS.md forbids domain Route Handlers |
| Map key abuse | Low–Med | Referrer-restricted keys; separate dev/prod |
| PII (email, display name) | Medium | AES-256-CBC + per-field IV at rest; HMAC `email_hash` for support lookup; privacy page; PIPL awareness |
| Admin reseed in prod | High | Default off; CI seed only |
| RDS exposure | High | Private subnet; SG to API only; no public RDS |
| Supply chain | Medium | Lockfile; `npm ci`; Dependabot |
| China map/regulatory | High (legal) | ICP/map licensing gate before mainland marketing (PR-012 checklist) |

**Threat model (v1):** mostly public read; primary threats are content defacement via bad merges, admin credential theft, dependency compromise, and accidental data exposure via public RDS (prevented by design).

---

## Observability

- **Logs:** structured JSON (`requestId`, route, `userId` if any) → CloudWatch Logs.
- **Metrics:** ALB/ECS CPU/memory, 5xx, latency p50/p95; Amplify build/host metrics.
- **Tracing:** defer OpenTelemetry; propagate `X-Request-Id` now.
- **Alerting:** 5xx and RDS storage/CPU → SNS email.
- **Health split:**
  - `GET /api/v1/healthz` — process liveness for ALB (no DB).
  - `GET /api/v1/readyz` — DB connectivity for deploy/smoke; rate-limit if exposed publicly.

---

## Rollout Plan

### Environments

| Env | Purpose | Data |
| --- | --- | --- |
| local | docker-compose MySQL | Seed content |
| dev | Shared AWS | Seed + experimental routes; `ENABLE_ADMIN_RESEED` may be true |
| prod | Public | Curated published routes; admin reseed **false**; seed on deploy |

### Feature flags

- `ENABLE_REGISTRATION`, `ENABLE_CHINA_MAP_PROVIDER`, `ENABLE_ADMIN_RESEED` (prod false).

### Deployment strategy

1. CDK bootstrap in **`ap-southeast-1` (Singapore)** — default all infra examples to Singapore; keep `env.region` parameterized for a possible later primary-region change.
2. GitHub OIDC role.
3. Amplify app with monorepo `appRoot: apps/web` (`amplify.yml`).
4. API image → ECR → **ECS Express Mode** rolling deploy in VPC with RDS access.
5. Migrate + seed job before/with traffic shift.
6. **Mandatory dev smoke** after first deploy: `healthz`, `readyz`, `GET /routes/:slug` for one seeded route, Amplify page load (`scripts/smoke-test.sh`).

### Rollback

- Express Mode/ECS previous revision; Amplify prior job; DB expand-contract only.

### Launch checklist hooks (PR-012)

- CORS/CSP verified on prod origins.
- China map keys present **or** SZ disclaimer UX verified.
- Legal/ICP decision recorded before mainland marketing push.
- Privacy page live; registration flag as intended.

---

## Muse / AI-agent Collaboration Workflow

### Product distinction

| Tool | Who | Role in this project |
| --- | --- | --- |
| **Meta Muse** (consumer agent / Muse Secure VM) | Non-IT friend | Draft idea-intake, edit `docs/product/**` and `content/routes/**` (incl. sibling GPX) by conversation; **does not** deploy AWS |
| **Muse Code** (developer terminal agent) | Owner only (optional) | Implement code under supervision; **must** read `AGENTS.md`; **forbidden** to change `infra/`, auth crypto, or secrets without explicit owner request |
| **Owner** | Technical | Clones repo, GitHub auth, runs seed/lint/tests, **opens/reviews/merges all PRs**, owns AWS |

**Locked collaboration (2026-12-16):** Friend drafts files via Meta Muse; **owner merges**. Friend **merge rights are not required** (file handoff or contributor PR without merge is fine; owner always merges).

### Swimlane

```mermaid
sequenceDiagram
  actor F as Friend non-IT
  participant MM as Meta Muse VM
  participant O as Owner
  participant MC as Muse Code optional
  participant GH as GitHub

  F->>MM: Describe idea / route in natural language
  MM->>F: Draft docs/product/idea-intake.md + content/routes/...
  F->>O: Send files or branch patch / share folder
  O->>GH: Create branch, commit content/docs
  opt Code change needed
    O->>MC: Implement UI/API against AGENTS.md
    MC->>O: Diff limited to apps/* packages/* (not infra)
  end
  O->>O: npm run lint test seed smoke
  O->>GH: Open PR and merge
  Note over GH: CI seed/deploy applies content to MySQL
```

### What agents should read first

1. `AGENTS.md`
2. `docs/runbooks/muse-content-workflow.md` (friend + Meta Muse)
3. `docs/product/features-v1.md`
4. `content/routes/README.md`
5. `packages/shared` schemas
6. App README only if coding

### `docs/runbooks/muse-content-workflow.md` (required in PR-001)

Must include:

- Exact steps: idea-intake → author `<slug>.md` metadata + waypoints → export/attach sibling **`<slug>.gpx` or `<slug>.geojson`** (do **not** hand-type dense coordinates) → send folder to owner.
- Published vs draft: without a track file, only `status: draft` is allowed.
- Commands **owner** runs: `npm run seed` (GPX→LineString), `npm run lint`, smoke.
- **Forbidden paths for friend/Meta Muse:** `infra/**`, `.github/workflows/**`, `apps/api/src/middleware/auth*`, Secrets, `.env*`.
- **Forbidden for Muse Code unless owner asks:** same infra/auth/secrets paths.
- Reminder: Phase 1 has **no** in-app “publish route” button.

### AGENTS.md contract (committed in PR-001)

Must include:

- Monorepo map; do not invent top-level folders.
- Node version; `npm run lint|test|dev|seed`.
- TypeScript strict; Zod at API boundary; **no secrets in repo**.
- **No Next.js Route Handlers for domain data or auth BFF in v1**; use `NEXT_PUBLIC_API_BASE_URL` → Express.
- **v1 SSR is anonymous**; Bearer only in client memory after login—do not invent server session stores.
- Map rules: WGS-84 storage; Leaflet for OSM/CARTO/Tianditu; **AMap for Gaode**; optional Google Maps **HK/intl only**; SZ without mainland keys → disclaimer (never Google/OSM as mainland silent fallback).
- Content rules: Git `content/` + sibling GPX/GeoJSON; seed overwrites by slug; LineString only.
- Auth rules: Bearer access; refresh cookie on API host; **`X-Requested-With: fetch` on refresh/logout**.
- PR size guidance; update docs/content when behavior changes.

### Content file example

Pair `sz-bay-trail.md` + `sz-bay-trail.gpx` (GPX omitted here; seed converts it):

```markdown
---
slug: sz-bay-trail
title:
  zh: 深圳湾海岸骑行道
  en: Shenzhen Bay Coastal Trail
region: guangdong
city: shenzhen
distanceKm: 12.4
difficulty: easy
elevationGainM: 80
elevationLossM: 80
status: published
trackFile: sz-bay-trail.gpx
---

summary.zh: 平坦海滨骑行，可见城市天际线。
summary.en: Flat waterfront ride with skyline views.

## Waypoints
| seq | name_zh | name_en | lat | lng | kind |
| --- | --- | --- | --- | --- | --- |
| 1 | 海岸公园起点 | Coastal Park Start | 22.5200 | 113.9700 | start |
| 2 | 会展中心 | Exhibition Center | 22.5250 | 113.9800 | via |
| 3 | 终点广场 | End Plaza | 22.5300 | 113.9900 | end |
```

---

## Phased Roadmap

```mermaid
timeline
  title Geographic and product phases
  section Phase 1
    SZ + HK browse MVP : Next.js + API + RDS ap-southeast-1
    Track GeoJSON + maps : Git content seed only
    Bearer JWT + refresh cookie : Express Mode + Amplify
  section Phase 2
    More China cities : Optional API drafts CMS
    User GPX library import : Shareable personal travel maps
    Favorites + elevation : Auth BFF optional
  section Phase 3
    International regions : Full i18n routing
    Device export Garmin etc : Fitness app connectors
    Optional Cognito : Native apps reconsideration
```

| Phase | Geography | Product |
| --- | --- | --- |
| **1** | Shenzhen, Hong Kong | Browse, detail, **track map**, ZH/EN chrome, Git seed, JWT, AWS **`ap-southeast-1`** |
| **2** | Other China cities | CMS drafts, favorites, search; **import GPS tracks into `user_tracks`**; **shareable personal travel maps**; still separate from curated routes |
| **3** | International | Full i18n; **export to sport watches/ecosystems (e.g. Garmin)**; deeper Strava/Garmin/RunKeeper connectors; optional Cognito |

---

## Open Questions

### Resolved decisions (2026-12-16)

1. **AWS region — Resolved:** Use **`ap-southeast-1` (Singapore)** for now; scaffold/default all infra examples to Singapore. Primary region **may change later** (keep CDK `env.region` parameterized).
2. **Mainland map providers — Resolved:** Support **both Gaode (高德) and Tianditu (天地图)** as first-class mainland options. **Optional Google Maps** reserved for HK/international where appropriate; **do not** use Google Maps as the mainland China tile path.
3. **Friend collaboration — Resolved:** Friend drafts files (via Meta Muse); **owner merges**. Friend merge rights are **not** required.
4. **Image hosting (MVP default) — Resolved for Phase 1:** Use **git / `apps/web/public` (or in-repo content assets)**; S3 pre-signed uploads later if needed.
5. **Product reservation — Resolved as Phase 2+ (not v1):** Future **export** to sport watches (e.g. Garmin) and **import** from Strava/RunKeeper/Garmin/etc. into a user library with shareable travel maps — architecture reserved (`user_tracks` / provenance); out of Phase 1 MVP and v1 PR Plan.

### Still open

1. **Mainland compliance:** ICP filing and licensed map publishing before marketing inside mainland? (**Launch gate** linked to PR-012.)
2. **Custom domain** for web and API (`app.example.com` + `api.example.com`) timing?
3. **Elevation data source:** manual in content vs DEM-derived from track later?
4. **Express Mode docs drift:** PR-010 verifies public-subnet → internet-facing ALB + public IPs still holds; if AWS changes defaults, fall back to thin custom Fargate with the **same** public-task / private-RDS / no-NAT shape before considering NAT.

---

## References

- Repo: https://github.com/codemachine001/cycling_travel_system.git
- Leaflet / China tile & GCJ-02 / ICP framing; Gaode JS API securityJsCode; Tianditu providers
- AWS: App Runner closed to new customers; ECS Express Mode guidance (2026)
- Amplify Hosting monorepo / Next.js SSR documentation
- Meta Muse (consumer) vs Muse Code (developer agent)—not interchangeable for a non-IT collaborator

---

## Risks (summary)

| Risk | Severity | Mitigation |
| --- | --- | --- |
| Meta Muse / Muse Code confusion | High | Swimlanes + muse-content-workflow.md |
| Dual content writers | High | Git-only writes in Phase 1 |
| Mainland maps wrong/unavailable | High | Acceptance table; disclaimer; legal gate |
| Amplify monorepo build break | Medium | `amplify.yml` + CI filter parity |
| ALB fixed cost | Medium | Cost table; avoid NAT; Express Mode |
| Owner ops overload | Medium | Express Mode + two envs |
| Scope creep | Medium | Non-goals + Phase 2 deferrals |

---

## PR Plan

Incremental, independently reviewable PRs from an empty repository to Phase 1. Auth CORS/rate limits land with the API/auth PRs—not deferred to launch hardening. Track/geo shared types land before map UI.

### PR-001 — Repository foundation & AI agent contract
- **Files/components:** `README.md`, `AGENTS.md`, root `package.json` (workspaces), `turbo.json`, `.gitignore`, `.nvmrc`, `docs/product/*`, `docs/runbooks/local-dev.md`, `docs/runbooks/muse-content-workflow.md`, `content/routes/README.md`
- **Depends on:** none
- **Description:** Monorepo skeleton, Muse vs Muse Code swimlanes, forbidden paths, idea-intake template—no runtime yet.

### PR-002 — Shared package, geo helpers & tooling baselines
- **Files/components:** `packages/shared` (Zod route/region schemas including **`trackGeojson`**, `LocalizedStringZ`, WGS84↔GCJ-02 helpers + unit tests), `packages/config`, root `lint`/`typecheck`
- **Depends on:** PR-001
- **Description:** Lock API/UI/content contracts and map projection tests before any UI map work.

### PR-003 — Local MySQL & database package
- **Files/components:** `docker-compose.yml`, `packages/db` **MySQL** migrations (`regions`, `cities` with `UNIQUE(region_id,slug)`, `routes.track_geojson`, `waypoints`, `pois`, `users`, `refresh_tokens`), `.env.example`, migrate runner via `mysql2`
- **Depends on:** PR-002
- **Description:** Runnable local schema matching the ER model.

### PR-004 — Express API read skeleton + CORS baseline
- **Files/components:** `apps/api` healthz/readyz, regions/cities/routes **read** endpoints, Zod validation, **CORS allowlist** from `WEB_ORIGIN`, basic global rate limit, Dockerfile
- **Depends on:** PR-003
- **Description:** First vertical read slice; safe cross-origin defaults before auth.

### PR-005 — JWT auth (Bearer + refresh cookie) & rate limits
- **Files/components:** auth register/login/refresh/logout, `refresh_tokens` usage, Bearer middleware, **`X-Requested-With` required on refresh/logout**, stricter login/register rate limits, cookie attributes; AGENTS.md auth/SSR-anonymous notes
- **Depends on:** PR-004
- **Description:** Locked auth transport + CSRF header; client-only authenticated calls; no route CRUD.

### PR-006 — Content importer & Shenzhen/HK seed pack
- **Files/components:** `content/routes/shenzhen/*`, `content/routes/hong-kong/*` as **`.md` + sibling `.gpx`/`.geojson`**, `scripts/seed-from-content.ts` (GPX→WGS-84 LineString), bilingual summaries, README authoring rules (published requires track file)
- **Depends on:** **PR-003** (merge requires seed succeeding against migrated DB); verify list/detail via **PR-004** API before merge
- **Description:** Idempotent Git→DB seed with Muse-viable track authoring; reseed overwrite-by-slug documented.

### PR-007 — Next.js web app shell (mobile-first, ZH/EN chrome)
- **Files/components:** `apps/web` layouts, browse pages, API client using Bearer-capable fetch helper, **UI dictionary ZH/EN**, Tailwind (or chosen CSS), README stating **no domain Route Handlers**, `.env.example` `NEXT_PUBLIC_API_BASE_URL`
- **Depends on:** PR-004
- **Description:** UI consuming real API; map placeholder acceptable.

### PR-008 — Map providers (Leaflet + AMap + optional Google) & track render
- **Files/components:** Leaflet for OSM/CARTO/Tianditu; **AMap for Gaode**; optional Google Maps wiring for HK/intl only; `pickProvider`; env keys; SZ disclaimer; render LineString + waypoints
- **Depends on:** PR-002 (geo helpers), PR-007, PR-006
- **Description:** Acceptance: HK Leaflet (and optional Google if keyed); SZ with Gaode **or** Tianditu keys draws correctly after GCJ conversion; SZ without mainland keys shows disclaimer (**no** OSM/Google mainland fallback).

### PR-009 — Route detail UX polish
- **Files/components:** elevation/difficulty/POI presentation, empty/error/disclaimer states, bilingual content rendering
- **Depends on:** PR-008
- **Description:** Complete browse + detail MVP UX.

### PR-010 — AWS CDK infra (Express Mode public tasks + private RDS)
- **Files/components:** `infra/` default **`ap-southeast-1`**, VPC (public + private subnets), SGs, **private RDS**, Secrets, ECR, **ECS Express Mode in public subnets** (internet-facing ALB, task public IPs), OIDC roles; Express Mode public-subnet checklist; `docs/runbooks/deploy.md`
- **Depends on:** PR-004
- **Description:** Dev first in Singapore; region parameterized for later move; **no NAT**; no public RDS; private ECS tasks out of v1 scope.

### PR-011 — Amplify monorepo hosting, CI/CD, and **dev smoke deploy**
- **Files/components:** `amplify.yml` (`appRoot: apps/web`, package name `web`), workflows `ci.yml` (`turbo build --filter=web`), deploy workflows, `scripts/smoke-test.sh`; **validate Amplify SSR/compute packaging vs amplify.yml sketch**; evidence of dev smoke: healthz, one seeded route, Amplify page load
- **Depends on:** PR-010, PR-007, PR-006
- **Description:** Parity builds + mandatory smoke gate before prod hardening.

### PR-012 — Prod hardening & Phase 1 launch checklist
- **Files/components:** alarms, CSP headers, prod CORS origins, `ENABLE_ADMIN_RESEED=false`, privacy page, mainland map/ICP checklist item, README launch section
- **Depends on:** PR-011, PR-009, PR-005
- **Description:** Security/observability baseline and go-live checklist for Shenzhen + Hong Kong.

---

## Key Decisions

*(Canonical table also appears above; repeated here per deliverable requirement.)*

1. **TypeScript monorepo (Next + Express + CDK)** — matches owner skills and agent friendliness.
2. **Express over Nest for v1** — lower ceremony.
3. **MySQL 8 on private RDS** — skill match; network isolation required.
4. **AWS region `ap-southeast-1` (Singapore) for v1 scaffold**; region may change later — parameterize CDK.
5. **ECS Express Mode for API in public subnets (internet-facing ALB, no NAT); RDS private** — App Runner unavailable; private tasks deferred.
6. **Amplify Hosting for Next with explicit monorepo `appRoot`** — validate SSR compute packaging in PR-011 smoke.
7. **Bearer access (client memory) + httpOnly refresh cookie on API host; anonymous SSR in v1** — split domains without inventing Next auth sessions.
8. **`refresh_tokens` + CSRF header on refresh/logout** — rotation/revocation and `SameSite=None` CSRF mitigation.
9. **Git `content/` sole Phase 1 write path; sibling GPX/GeoJSON for tracks** — Muse-viable dense geometry; **separate from future `user_tracks`**.
10. **`track_geojson` LineString only (required for published)** — seed merges multi-segment inputs.
11. **Gaode + Tianditu first-class mainland; optional Google Maps for HK/intl only; SZ disclaimer without mainland keys** — never Google/OSM as silent mainland basemap.
12. **`UNIQUE(region_id, city.slug)`** — Phase 2-safe.
13. **ZH+EN chrome and content in Phase 1** — appropriate for SZ/HK.
14. **Friend drafts (Meta Muse); owner merges** — friend merge rights not required.
15. **Phase 2+ reserved: user GPS import library, shareable personal maps, device export (Garmin etc.)** — not Phase 1 MVP.
16. **CORS/rate limits with API/auth PRs; smoke deploy in PR-011** — hardening is not all left to the last PR.
17. **MVP images in git/public** — S3 uploads later.
18. **`apps/mobile` reserved for Expo/RN (Apple + Android)** — same API; not built in Phase 1.
19. **Wan may add features anytime via Muse** — Owner merges; `idea-intake.md` + `wan-content-requirements.md`.
20. **AWS setup lives in `infra/`** — CDK + `infra/scripts/bootstrap.*`; Wan/Muse must not deploy without Owner.

---

## Merge addendum (2026-12-16)

Product sources merged into the repo:

- Muse lean pack → `docs/product/FEATURE-SPEC.md`, `content-model.md`, etc.
- Wan’s 12 items → `docs/product/wan-content-requirements.md` (phased).
- Preview for non-IT Wan → `docs/runbooks/preview-for-wan.md`.
- Monorepo scaffold: `apps/web`, `apps/api`, `apps/mobile` (reserved), `packages/*`, `infra/`, `content/routes/`, `.github/workflows/ci.yml`.

Map provider preference tightened: **HK / Taiwan / Japan → Google Maps**; mainland → **Gaode** (Tianditu first-class alternative).

---

*End of design document.*
