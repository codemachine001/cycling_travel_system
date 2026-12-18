# Phase 1 review checklist

**Status:** Draft for Owner + Wan review  
**Date:** 2026-12-16  
**Geography:** Shenzhen + Hong Kong only  
**Product shape:** Curated browse site (Git content → seed → API → web)

Mark each row: `OK` / `Change` / `Defer` / `Drop`. Add notes in the last column.

Related docs:

- Architecture: `docs/design/cycling-travel-system-architecture.md`
- Wan requirements map: `docs/product/wan-content-requirements.md`
- Muse feature spec: `docs/product/FEATURE-SPEC.md`

---

## A. Product / UX

| # | Item | Notes | Review |
| --- | --- | --- | --- |
| 1 | Route list / directory (主線＋路線目錄 style) | Curated SZ + HK routes | |
| 2 | Route detail | Distance, difficulty, elevation summary, bilingual summary | |
| 3 | Track map | Dense GPX/GeoJSON line on the map | |
| 4 | Map-first layers | Route + food + sights + support + metro **markers** (curated data) | |
| 5 | Road classification | 專用單車道 / 可踩 / 禁踩或不建議 on curated tracks | |
| 6 | Food POIs | Per-capita price; score + source + date; Dianping &lt; 4.1 → do not recommend | |
| 7 | Sight / attraction POIs | Distance from route, worth-going, real photo / street-view links | |
| 8 | Support POIs (~3 km idea) | Café, mall, repair, pump as curated points (**not** live help) | |
| 9 | Curated route **GPX download** | Download the published track | |
| 10 | ZH + EN UI | Chrome + bilingual content fields | |
| 11 | Mobile-friendly web | Responsive Next.js | |
| 12 | Regional maps | Mainland: **Gaode** (Tianditu OK); HK: **Google** preferred | |

---

## B. Content & collaboration

| # | Item | Notes | Review |
| --- | --- | --- | --- |
| 13 | Content in Git | `content/routes/<city>/<slug>.md` + sibling `.gpx` / `.geojson` | |
| 14 | Wan + Muse draft; Owner merges | No friend merge rights required | |
| 15 | Seed into MySQL | `npm run seed` upserts by slug | |
| 16 | Track file required | Published route must have GPX/GeoJSON | |
| 17 | Images in git / `public` | MVP; no S3 admin upload yet | |

---

## C. Backend / platform

| # | Item | Notes | Review |
| --- | --- | --- | --- |
| 18 | Express API `/api/v1` | Regions, cities, routes list/detail/geojson | |
| 19 | MySQL 8 | Local Docker + later private RDS | |
| 20 | Auth | Register/login, Bearer access JWT, refresh cookie, `/me` | |
| 21 | Health endpoints | `healthz` / `readyz` for deploy | |
| 22 | AWS deploy | Amplify (web) + ECS Express Mode (API) + RDS; region **ap-southeast-1** | |
| 23 | CI + IaC | GitHub Actions; CDK under `infra/` | |
| 24 | `apps/mobile` reserved only | No iOS/Android build in Phase 1 | |

---

## D. Explicitly **not** Phase 1

Confirm these stay out of Phase 1 (or mark `Move to P1` if you disagree).

| Item | Planned phase | Review |
| --- | --- | --- |
| Live **車友救助** (one-tap GPS, notify riders) | Phase 2+ | |
| Admin console / in-app route CRUD | Phase 2 | |
| Point-to-point planner (悠閒／最短／避大路) | Phase 1.5 / 2 | |
| TCX / KML export (beyond curated GPX) | Phase 1.5 / 2 | |
| Interactive Shenzhen metro map + station picker + remaining distance | Phase 1.5 / 2 | |
| 關口接駁 travel times | Phase 1.5 / 2 | |
| 攰咗點走 (metro / bus / taxi / 貨拉拉) | Phase 1.5 / 2 | |
| Strava / Garmin **user** import + privacy crop + public share | Phase 2+ | |
| Native Apple / Android app | Phase 2+ | |
| Booking / payments / social feed | Out of scope | |

---

## E. Wan’s 12 items — Phase 1 mapping

| Wan # | Topic | In Phase 1? | Review |
| --- | --- | --- | --- |
| 1 | 地圖優先 multi-layer | **Partial** — curated layers; live 救助 no | |
| 2 | 當地地圖 providers | **Yes** | |
| 3 | 點對點 + multi export | **GPX download only**; planner later | |
| 4 | 地鐵揀站 + remaining distance | **No** (1.5/2) | |
| 5 | 深圳地鐵圖 | **No** (1.5/2) | |
| 6 | 關口接駁 | **No** (1.5/2) | |
| 7 | 攰咗點走 / 撤退 | **No** (1.5/2) | |
| 8 | 馬路分類 | **Yes** | |
| 9 | 食物 4.1 規則 | **Yes** | |
| 10 | 景點 fields | **Yes** | |
| 11 | 沿途支援 / 救助 | **Support POIs yes**; live 救助 **no** | |
| 12 | 用戶 Strava/Garmin 分享 | **No** (2+) | |

---

## F. Sign-off

| Role | Name | Date | Decision |
| --- | --- | --- | --- |
| Owner | | | Approve / Approve with changes / Reject |
| Wan | | | Approve / Approve with changes / Reject |

### Agreed changes (fill after review)

1. …
2. …

### Next step after approval

Lock this file as Phase 1 acceptance checklist; implement remaining PR-003+ against sections A–C only.
