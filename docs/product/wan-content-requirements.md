# Wan content / feature requirements (merged 2026-12-16)

Source: Wan’s product list for the cycling travel website.  
Cross-check: Muse `FEATURE-SPEC.md`, architecture design doc.  
**Phase 1 review checklist:** `docs/product/phase-1-review-checklist.md`

## Collaboration

- Wan may **update and add features anytime** by talking to Meta Muse.
- Muse drafts docs under `docs/product/` or content under `content/routes/`, or opens a branch.
- **Owner merges** to `main`. Do not deploy, open paid cloud, or change secrets without owner confirmation.

## Requirements map

| # | Requirement | Spec status | Target phase |
| --- | --- | --- | --- |
| 1 | 地圖優先：路線、食物、景點、支援、救助、地鐵站一張圖睇晒 | **Added** — map-first multi-layer UX | Phase 1 layers for curated; rescue live Phase 2+ |
| 2 | 當地地圖：大陸高德；香港／台灣／日本 Google Maps | **Tightened** — provider-by-region matrix | Phase 1 |
| 3 | 點對點規劃：悠閒／最短／避大路；匯出 GPX／TCX／KML | **Added** to backlog | Planner Phase 1.5/2; curated GPX download Phase 1 |
| 4 | 地鐵選擇：最近站、沿途站可揀；每站剩餘騎行距離 | **Added** | Phase 1.5/2 |
| 5 | 深圳地鐵圖：可撳、放大、搜尋 | **Added** | Phase 1.5/2 |
| 6 | 關口接駁：各關口坐地鐵去唔同站要幾耐 | **Added** | Phase 1.5/2 |
| 7 | 攰咗點走：地鐵、巴士、叫車、貨拉拉撤退 | **Added** | Phase 1.5/2 |
| 8 | 馬路分類：專用單車道／一般可踩／禁踩或不建議 | **Added** | Phase 1 (on curated tracks) |
| 9 | 食物：大眾點評 &lt; 4.1 唔推；人均價＋評分來源 | **Added** | Phase 1 content rules |
| 10 | 景點：離路線距離、值得去、實景／街景 | **Added** | Phase 1 POI schema |
| 11 | 沿途支援：3 km café／商場／維修充氣／車友救助 | **Added** | Support POIs Phase 1; live rescue Phase 2+ |
| 12 | 用戶分享：Strava／Garmin 匯入公開＋私隱裁剪 | **Reserved** Phase 2+ with privacy crop rule | Phase 2+ |

## Food recommendation policy (locked)

- Do **not** recommend a food POI if Dianping (大眾點評) score is **below 4.1**, when a score is available.
- Always show **score, source, and date** (or mark 「未查到」— never invent ratings).
- Support price bands (e.g. ¥80 / 100 / 150 / 200).

## Map provider matrix (locked)

| Region | Preferred basemap |
| --- | --- |
| Mainland China (e.g. Shenzhen) | **Gaode (高德)**; Tianditu also first-class |
| Hong Kong | **Google Maps** (fallback OSM/CARTO if no key) |
| Taiwan | **Google Maps** |
| Japan | **Google Maps** |

Never use Google Maps as the mainland China basemap.

## Privacy (UGC)

Before a user route is public: **crop / fuzz start and end near home**. Personal preference and health data stay private.
