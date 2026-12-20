# Layout reference — Wanderlog-style IA for cycling travel

**Date:** 2026-12-20  
**Owner preference:** use [Wanderlog](https://wanderlog.com/zh) as the **layout / UX pattern**, not as a clone of hotels, bookings, or social guides.  
**Content source:** Muse demo (`docs/product/muse-prototype-inventory.md`) fills the cards and detail pages.  
**Status:** Approved direction for `apps/web` (Owner). Agents implement this IA; do not rebuild the Muse 12-tab SPA.

Wanderlog’s useful idea is simple: **a short public site, card listings, then a list + map split.** That is enough to present our Shenzhen / Hong Kong cycling content.

---

## 1. Site map (three public surfaces)

| Nav | Route | Wanderlog analogue | Our job |
| --- | --- | --- | --- |
| Home | `/` | Marketing home | Features + short copy + a few route cards |
| Cycling route guides | `/guides` | [Travel guides](https://wanderlog.com/guides) | Search + thumbnail boxes of curated routes |
| Route detail | `/guides/[slug]` | Guide / itinerary view | Muse-style content, **map on the right** |
| Cycling planner | `/planner` | Trip map / itinerary builder | **Filters on the left, route on the right** |

Chrome: ZH + EN. Optional later: 悠閒榜, 香港馬路, 一家大細 — as filters or sections inside Guides, not extra top-level tabs.

---

## 2. Home `/`

Keep it quieter than Wanderlog’s long landing page. Three blocks only.

1. **Hero** — one line of product intent (leisure cycling, SZ + HK first) + two buttons: `Browse guides` / `Plan a ride`.
2. **Feature list** — 4–6 items, each a title + one sentence. No dense Muse tab bar.

   Suggested Phase 1 set:

   | Feature | One-line description |
   | --- | --- |
   | Curated cycling guides | Shenzhen and Hong Kong routes with distance, difficulty, food and bailouts |
   | Track on the map | Dense GPX line, road class, metro and support markers |
   | Food along the ride | Dianping &lt; 4.1 not recommended; price band + source + date |
   | GPX for your computer | Download the published track for Garmin / COROS / others |
   | Point-to-point planner | Start, end, bike type, metro options (shell in Phase 1, live routing later) |
   | Family split (later) | A team by metro, B team by bike, same meetup |

3. **Route summaries** — 4–8 cards from `GET /api/v1/routes` (hero `sz-dongguan` first). Card = thumbnail, name, km, difficulty, one-line blurb. **Light list animation:** staggered fade/slide-in on first paint; respect `prefers-reduced-motion`. Click → `/guides/[slug]`.

Do **not** put the full 47-route catalog on Home.

---

## 3. Cycling route guides `/guides`

Match Wanderlog guides: **search on top, boxes underneath.**

```text
┌─────────────────────────────────────────────┐
│  Search  [ Shenzhen bay / 鹽田 / 吐露港… ]  │
│  Chips: 全部 · 深圳 · 香港 · 輕鬆 · 中等 · 挑戰 │
└─────────────────────────────────────────────┘
┌──────────┐ ┌──────────┐ ┌──────────┐
│ thumb    │ │ thumb    │ │ thumb    │
│ title    │ │ title    │ │ title    │
│ km · easy│ │ km · …   │ │ …        │
│ 2-line   │ │ 2-line   │ │ 2-line   │
└──────────┘ └──────────┘ └──────────┘
```

**Card fields** (from Muse catalog / API list):

- Thumbnail (`image` in seed / `apps/web/public`)
- Title zh + en
- City, km, difficulty, daysLabel
- Two-line `summary` / `blurb`

Search: name, city, region, summary (`q` on `GET /api/v1/routes`). Empty state: “No published routes match”. Click a box → `/guides/[slug]`.

---

## 4. Route detail `/guides/[slug]` — list left, map right

This is the Wanderlog itinerary pattern applied to **one curated ride**.

```text
┌──────────────────────────┬─────────────────────┐
│ Title, km, difficulty    │                     │
│ GPX download             │   Map (sticky)      │
│ Summary                  │   track LineString  │
│ Stops (scroll)           │   waypoints         │
│ Lunch / dinner POIs      │   food / sight /    │
│ Road class notes         │   support / metro   │
│ Metro bailouts           │   layers toggles    │
│ Tips                     │                     │
└──────────────────────────┴─────────────────────┘
```

**Desktop:** left ~40–45% scrollable article, right ~55–60% sticky map.  
**Mobile:** map first (short), then the same article stacked; optional “Show map” FAB.

**Left-column content = Muse demo fields**, not Wanderlog hotel/flight blocks:

- Hero image, bilingual title, km, difficulty, season, fromHK
- Stops in order (name, note, access)
- Lunch / dinner with 4.1 rule
- Road classification
- Metro bailouts / 出發實用包
- Tips, source label + URL
- GPX / later TCX·KML

Clicking a stop or POI on the left pans the map. Map providers stay as locked: mainland Gaode/Tianditu, HK Google preferred.

---

## 5. Cycling planner `/planner` — filters left, route right

Wanderlog trip-builder chrome, cycling fields.

```text
┌──────────────────────────┬─────────────────────┐
│ Start point              │                     │
│ End point                │   Suggested track   │
│ Bike type                │   + alternatives    │
│ Include transport        │   (leisure / short /│
│   ☐ metro  ☐ bus         │    avoid arterial)  │
│   ☐ taxi / 貨運          │                     │
│ Preference               │   Stops / POIs      │
│   leisure / shortest /   │                     │
│   avoid big roads        │                     │
│ [ Find route ]           │                     │
└──────────────────────────┴─────────────────────┘
```

**Phase 1 (layout only, no routing engine):** form works; result panel lists **curated guides** whose start/end/city match the query (e.g. 深圳灣口岸 → 虎門 → `sz-dongguan` west). Map draws that published track. Copy: “Suggested published rides” — do not pretend it is live OSRM.

**Phase 1.5 / 2:** same layout, real point-to-point routing, remaining metro km, family split as extra options.

Place names for autocomplete: Muse `PRESET_PLACES` / ports (深圳灣口岸, 蓮塘口岸, 松山湖, 吐露港…).

---

## 6. Why this fits our content

| Muse 12-tab prototype | Wanderlog-style site |
| --- | --- |
| 主線＋路線目錄 | Home cards + `/guides` grid |
| Route story, stops, food, GPX | `/guides/[slug]` left column |
| Map-first layers | Right-hand map on detail + planner |
| 悠閒長度榜 | Sort/filter on `/guides` |
| 香港馬路圖 | Road-class layer / later filter |
| 點對點搜尋 | `/planner` |
| 地圖搵嘢 / 人均價錢 | Layers + filters on detail map |
| 一家大細 / 地鐵圖 / 救助 / UGC | Later phases; do not add as Home tabs |

The Muse site is **content-rich and tab-heavy**. Wanderlog is **sparse chrome + map**. Use Wanderlog for structure; use Muse for what goes in the boxes.

---

## 7. Implementation notes for agents

- Pages live in `apps/web` App Router. Domain data from `apps/api` only.
- Reuse one `SplitMapLayout` (left scroll, right map) for detail and planner.
- Card grid component shared by Home (few) and Guides (all published).
- Animation: CSS/Framer stagger on cards only; no auto-playing hero video required.
- Images: git / `public` in Phase 1 (`phase-1-review-checklist` item 17).
- Do not copy Wanderlog branding, CSS, or assets.
- Do not copy Muse HTML/JS; seed Markdown + GPX.

**PR mapping:** Home + Guides grid → PR-007; map on detail → PR-008/009; planner shell can ship with PR-007 as a form + curated match, live routing later.
