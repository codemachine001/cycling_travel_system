# Muse prototype inventory — 國內騎行路線分享版

**Date:** 2026-12-20  
**Source (Wan / Meta Muse share):**  
https://muse.ai/s/guo-nei-qi-xing-lu-xian-fen-xiang-ban-xnr75vxu9oxj0xt/ELEXI2wfx0oudPt69iKJYthW7J-Mq-KaVFBfHmAJ4E8  

**What this is:** a **live Muse artifact** (HTML app on `*.cf.metaaiusercontent.com`), title **國內騎行路線分享版**. It is a **layout + data snapshot**, not canonical source. Canonical product lives in this Git repo (`AGENTS.md`, `content/routes/`, `apps/*`).

**How it was studied:** share page → Cloudflare space `index.html` (~430k UTF-8 chars of inline JS data). Assets (GPX/images) need the share cookie; they were **not** copied into git.

---

## 1. What the prototype is for

Map-first **leisure cycling** site for riders who start from **Hong Kong / Shenzhen ports**, then ride Shenzhen, Dongguan, Greater Bay Area, and later Taiwan / Japan.

Positioning in the prototype (same as `FEATURE-SPEC.md`):

- Platform for sharing, not a closed content publisher.
- Home is **map + route catalog**, not a social feed.
- Guest mode: nothing persisted; social login reserved.
- Language chrome: **zh-HK / zh-CN / en**.

---

## 2. Screens (tabs)

From `STRINGS` in the prototype:

| Tab key | zh-HK | Role |
| --- | --- | --- |
| `tabRoutes` | 主線＋路線目錄 | Featured SZ→DG main line + 47-route catalog |
| `tabLeisure` | 悠閒長度榜 | 44 leisure routes ranked by km (not fake popularity) |
| `tabHkRoads` | 香港馬路圖 | HK roads tagged 專用道 / 可踩 / 禁踩 |
| `tabPlanner` | 點對點搜尋 | Leisure / shortest / avoid arterial suggestions |
| `tabDiscover` | 地圖搵嘢 | Map layers: food, sights, support, metro |
| `tabPrices` | 人均價錢 | Filter food by ¥80 / 100 / 150 / 200 |
| `tabFavourites` | 我的最愛 | Local-only favourites |
| `tabBuilder` | 串連行程 | Stitch routes into a multi-day plan |
| `tabFamily` | 一家大細分隊 | A team transit / B team bike, same meetup |
| `tabMetro` | 深圳地鐵圖 | Port→station times + tap station for remaining ride km |
| `tabCommunity` | 用戶路線 | Upload GPX/TCX/KML, privacy crop, guest publish |
| `tabRescue` | 車友救助 | One-tap GPS help + nearby helpers + 貨拉拉 estimate |

Also on the **main-line detail** page: 出發實用包 (port hours, metro bailouts, toilets, traffic links, Garmin GPX).

---

## 3. Locked product rules (observed in code)

These already match `wan-content-requirements.md` / `AGENTS.md`. Keep them.

| Rule | Prototype constant |
| --- | --- |
| Dianping / listed score **&lt; 4.1 → do not recommend** | `DIANPING_MIN = 4.1` |
| Price bands | `PRICE_BANDS = [80, 100, 150, 200]` |
| Road classes | `dedicated` 專用單車道 / `road` 一般馬路可踩 / `mixed` / `banned` 禁止／不建議 |
| Map by region | Mainland: 當地最常用（Gaode）；HK/TW/JP: Google preferred |
| Export | GPX / TCX / KML; WGS-84 for devices |
| Watch brands | Garmin, COROS, Suunto, Polar, Wahoo, Hammerhead, iGPSPORT, Magene, Bryton, 行者／兩步路, Google Earth |
| Bike types | 共享單車、摺車、公路車、瓜車／山地車、當地租車 |
| Metro + bike | Shared bikes **cannot** board; foldable bike in a bag per SZ luggage rules |
| Guest session | Share page stores nothing; content dies when the tab closes |
| Ranking | Leisure list by **kilometres**, never fake ride-count popularity |
| Food scores | Always show source + date-ish line; never invent |

---

## 4. Data volumes in the snapshot

| Collection | Count | Notes |
| --- | --- | --- |
| `DATA.ROUTES` catalog | **47** | Full cards: stops, lunch/dinner, tips, HK access, source URL |
| `DATA.LEISURE_ROUTES` | **44** | Overlaps catalog; sorted as 長度榜 |
| `CURATED_POIS` | **96** | food / sight / support-style points with lat/lng |
| `PRESET_PLACES` | **127** | Planner / search place names |
| `HK_ROADS` | **13** | Segment-level road class + banned alternatives |
| `FAMILY_PLANS` | **9** | Split-team meetups |
| `METRO_PORTS` | **8** | SZ / HK rail ports + walk to station |
| `METRO_DESTS` | **13** | Ride destinations with lat/lng |
| `METRO_BAILOUTS` | **18** | Main-line retreat stations |
| `GPX_ROUTES` | **2** | West SZ Bay→Humen; East Liantang→Songshan Lake |
| `SCENE_POINTS` | keyed by route id | Street-view / photo / map midpoints |
| `ROUTE_ROAD_SEGS` | TW ring + JP long routes | Road-class segments for island loops |

GPX files referenced (not committed here):

- `shenzhen-bay-to-humen.gpx` — west line ~73 km to Humen, ~111.5 km with Songshan Lake extension (OSM bicycle routing)
- `liantang-to-songshan-lake.gpx` — east line ~74.4 km

---

## 5. Route catalog (`DATA.ROUTES`)

Region order in the UI: **香港 → 國內 → 台灣 → 日本**.

### 5.1 主線 (hero)

| id | name | km | difficulty |
| --- | --- | --- | --- |
| `sz-dongguan` | 深圳→東莞主線：深圳灣／蓮塘雙出發 | 76 / 110 / 82 | 挑戰 |

West: 深圳灣口岸 → 前海／歡樂港灣 → 西灣 → 沙井 → 松崗 → 長安 → 虎門威遠炮台（→ 松山湖／莞城可園）.  
East: 蓮塘口岸 → 甘坑 → 觀瀾 → 塘廈 → 黃江 → 松山湖.

### 5.2 灣區近便

| id | name | km | difficulty |
| --- | --- | --- | --- |
| `sz-bay` | 深圳灣—前海山海連城 | 20 | 輕鬆 |
| `sz-yantian` | 鹽田海濱綠道・大梅沙 | 20 | 輕鬆 |
| `sz-yantian-nanao` | 鹽田海鮮街→南澳串連線 | 49 | 中等 |
| `zhuhai` | 珠海情侶路海濱線 | 28 | 輕鬆 |
| `guangzhou` | 廣州生物島＋海珠湖 | 25 | 輕鬆 |
| `zhaoqing` | 肇慶星湖綠道・七星岩 | 19 | 輕鬆 |
| `huizhou` | 惠州稔平半島・雙月灣—巽寮灣 | 100 | 中等 |

### 5.3 國內經典

陽朔遇龍河、廈門環島路、千島湖環湖、海南東線、環青海湖、成都天府綠道.

### 5.4 台灣

環島 1 號線、環島 2 號線（標 2026 年底啟用）、淡水河濱、日月潭、池上、墾丁鵝鑾鼻.

### 5.5 日本

四國一周、島波海道、四萬十／足摺、四國喀斯特、祖谷溪、琵琶湖一周、東京荒川、京都桂川.

### 5.6 香港 catalog routes (also in leisure list)

吐露港、超級單車徑、南生圍、將軍澳跨灣、東涌海濱、東涌—欣澳、梅窩銀礦灣、梅窩—長沙、芝麻灣 MTB、東涌—昂坪、東涌—大澳、愉景灣、沙田—馬鞍山、將軍澳單車網、荃灣—黃金海岸、上水—落馬洲、天水圍—下白泥、啟德共融通道、長洲.

---

## 6. Leisure ranking extras (not all in `ROUTES`)

SZ / GBA short greens: 西部濱海示範段 50 km, 增江畫廊, 石岩湖, 龍華環城, 西麗湖, 同沙, 岐江, 梧桐綠道, 大沙河, 玄碧湖, 順峰山, 淘金山, 禮樂綠廊, 福田河, 西灣—前海, 前海段 4 km, 西九海濱 1.8 km, 荃灣海濱 2.3 km, plus TW/JP “easy cuts” (日月潭向山段, 環島2號淡基段, 島波半程, 四萬十佐田橋).

---

## 7. Hong Kong road-class map (`HK_ROADS`)

Each item has `segs[]` of `dedicated | road | mixed | banned`.

| id | name | area | km |
| --- | --- | --- | --- |
| `hkr-tc-sunnybay` | 東涌—欣澳（翔東路） | 大嶼山 | 12 |
| `hkr-muiwo-cheungsha` | 梅窩—貝澳—長沙 | 大嶼山 | 12 |
| `hkr-tc-ngongping` | 東涌—昂坪 | 大嶼山 | 10 |
| `hkr-tc-taio` | 東涌—石壁—大澳 | 大嶼山 | 26 |
| `hkr-muiwo-tc` | 梅窩—白芒—東涌 | 大嶼山 | 13 |
| `hkr-tsuenwan-goldcoast` | 荃灣—黃金海岸 | 新界 | 16 |
| `hkr-shatin-taimeituk` | 沙田—大美督（吐露港） | 新界 | 22 |
| `hkr-tuenmun-sheungshui` | 屯門—元朗—上水 | 新界 | 35 |
| `hkr-tinshuiwai-paknai` | 天水圍—下白泥 | 新界 | 14 |
| `hkr-saikung-manlee` | 西貢—萬宜東壩 | 新界 | 20 |
| `hkr-taipo-lukeng` | 大埔—鹿頸 | 新界 | 18 |
| `hkr-shaukeiwan-sheko` | 筲箕灣—石澳 | 港島 | 10 |
| `hkr-aberdeen-stanley` | 香港仔—赤柱 | 港島 | 11 |

Banned examples (do not recommend as cycling track): 北大嶼山公路、屯門公路、吐露港公路、后海灣幹線／深圳灣公路大橋、行車隧道、行山徑當捷徑.

---

## 8. Family split-trip plans (`FAMILY_PLANS`)

| id | title | tags |
| --- | --- | --- |
| `sz-bay` | 深圳灣公園海濱集合 | 半日輕鬆、有長輩、有細路 |
| `happy-harbour` | 歡樂港灣摩天輪下見 | 半日輕鬆、有細路、有長輩 |
| `dameisha` | 大梅沙沙灘會合 | 全日、沙灘玩水、有細路 |
| `gankeng` | 甘坑客家小鎮慢活日 | 半日輕鬆、有長輩、有細路 |
| (id in file) | 松山湖環湖大會師 | — |
| | 虎門炮台歷史之旅 | — |
| | 廣州生物島環島遊 | — |
| | 海珠湖望廣州塔 | — |
| | 順德順峰山＋雙皮奶 | — |

Pattern: A 隊地鐵／車 + wait activity; B 隊綠道 km; shared food + metro bailout.

---

## 9. Ports, metro, rescue, support

**Ports (`METRO_PORTS`):** 深圳灣、蓮塘、羅湖、福田、皇崗、文錦渡、沙頭角、西九龍高鐵→福田.

**Hero port hours (`PORT_INFO`):** 深圳灣旅檢 06:30–24:00; 蓮塘 07:00–22:00 (earliest close). 24h fallback: 皇崗.

**Rescue (`QUICK_RESCUE`):** 爆胎、冇氣、工具／基本維修、機械故障、冇電／冇燈、迷路 (+ full `RESCUE_KINDS` also 受傷、其他). One-tap GPS, 2-hour expiry. Helpers opt-in; 五星救援榜. 3 km support: café / mall / repair / pump. 貨拉拉 estimate via `EMERGENCY_TARIFF` (小麵包車 / 中麵包車) — estimate only.

**Food POI example schema** (`POI_DETAILS`): `worth` stars, `stay`, `bestTime`, `entries[]` with `scoreValue`, `scoreLine` (source), `avgYuan`, `dishes`, `url`. Matches Phase 1 food policy.

---

## 10. Map to our Git Phase plan

Use this when agents argue about scope. Prototype implements **almost the whole vision**; Phase 1 in this repo is a **curated browse slice**.

| Prototype tab / feature | Phase in this repo |
| --- | --- |
| 主線＋SZ/HK catalog browse | **Phase 1** |
| Track map + GPX download (curated) | **Phase 1** |
| Map layers: food / sights / support / metro **markers** (curated) | **Phase 1** |
| 馬路分類 on curated / HK roads | **Phase 1** (HK roads map can start as content) |
| 食物 4.1 + 人均 bands | **Phase 1** |
| ZH/EN chrome (zh-CN extra is nice-to-have) | **Phase 1** ZH+EN |
| 悠閒長度榜 | Phase 1 if data is curated km sort; no fake stats |
| 點對點 planner (OSRM/BRouter-style) | **Phase 1.5 / 2** |
| 深圳地鐵圖 + remaining ride km + 關口坐車時間 | **Phase 1.5 / 2** |
| 一家大細分隊 | **Phase 1.5 / 2** |
| 串連行程 builder | **Phase 1.5 / 2** |
| 我的最愛 (local then account) | **Phase 2** |
| 用戶 GPX 上載 + 屋企附近裁剪 | **Phase 2+** |
| 車友救助 live GPS | **Phase 2+** |
| 貨拉拉下單 | **Phase 2+** (estimate copy OK later) |
| Native iOS/Android | `apps/mobile` reserved, not Phase 1 |
| TW / JP / 國內經典 beyond SZ+HK | **Phase 2–3 geography** — keep as catalog notes, do not seed as published Phase 1 routes unless Owner expands geography |

**Phase 1 seed candidates (from this prototype, SZ+HK only):**

1. `sz-dongguan` (west + east GPX pair)  
2. `sz-bay`  
3. `sz-yantian` and/or `sz-yantian-nanao`  
4. HK leisure: `hk-tolo`, `hk-super` (or segment), `hk-namsangwai`, `hk-tko`, `hk-tungchung-bay`, plus a few more Owner picks  
5. Matching food/sight/support POIs from `CURATED_POIS` **only if** score source+date exist; drop entries below 4.1  

Do **not** paste prototype HTML/JS into `apps/web`. Rebuild against Express API + `content/routes/*.md` + sibling GPX.

---

## 11. Already in `docs/` before this file

`FEATURE-SPEC.md`, `features-muse-notes.md`, `content-model.md`, and `wan-content-requirements.md` already captured **feature names**. They did **not** capture:

- Concrete 47+44 route ids and km
- HK road-class segment list
- 96 curated POIs / 127 preset places
- 9 family plans
- Port hours and 18 metro bailouts
- That the live share app is a full SPA, not a static brochure

That gap is why this inventory exists.

---

## 12. Agent rules when using this inventory

1. Treat numbers, scores, and photos as **unverified snapshots**. Re-check before publishing a seed route.
2. Do not invent missing Dianping/Ctrip scores.
3. OSM-generated GPX in the prototype is a **draft track**; Owner should replace with a real ride file when possible (`content/routes/README.md`).
4. Do not copy Muse inline JS into the TypeScript monorepo.
5. New ideas from Wan still go through `idea-intake.md` + a branch + PR.
