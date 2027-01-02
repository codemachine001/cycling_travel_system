# handoff.md — AI agent 交接

任何 agent（Wan 手機 Muse、Owner Desktop AI）開工前先讀；做完要更新。

## 1. 專案係咩

- 單車旅行／悠閒騎行平台：網站 + API + AWS；稍後 **Apple／Android**（`apps/mobile` 已預留）。
- Phase 1：深圳＋香港策展路線瀏覽、地圖、內容 Git 種子。
- 產品規格：`docs/product/FEATURE-SPEC.md`、`docs/product/wan-content-requirements.md`
- Phase 1 檢視清單：`docs/product/phase-1-review-checklist.md`
- 架構／PR 計劃：`docs/design/cycling-travel-system-architecture.md`
- API 安全／錯誤：`docs/design/api-security-and-errors.md`
- **docs 目錄：** `docs/README.md`（規劃散落邊份檔）
- Muse 分享站盤點：`docs/product/muse-prototype-inventory.md`
- **公開網站佈局：** `docs/product/layout-wanderlog-reference.md`（Wanderlog 式 Home／Guides／地圖右欄；內容用 Muse）
- Agent 規則：`AGENTS.md`
- **分支規則：`CONTRIBUTING.md`（禁止直接改 `main`）**

## 2. 而家狀態（2027-01-02）

- GitHub：`https://github.com/codemachine001/cycling_travel_system.git`
- **本機 clone：** `C:\Users\wyman\OneDrive\Documents\Projects\cycling_travel_system`
- `main`：PR #3 已 merge（shared Zod/geo + MySQL + PII/SSO + ERD）
- **進行中：** `feat/api-read-routes`（GitHub PR #5）— PR-004 Express 讀 API（包含 `docs/api-security-errors`、`002_api_error_logs.sql` 及 review 修補；本機 MySQL 8.4 已 migrate 至 `002` 並通過實機 smoke test）
- `apps/web` 業務頁面同 `content/routes/` 種子仍未做
- Hosting 計劃：AWS Amplify web + ECS API + RDS `ap-southeast-1`（未 deploy）

## 3. 規則（摘要）

1. 開工讀本檔 + `AGENTS.md` + `CONTRIBUTING.md` + 相關 `docs/product/*`
2. **強制：所有改動用新 branch + Pull Request；禁止直接 commit／push `main`**
3. 唔作假評分／價錢／熱門
4. 收費、部署、刪資料、改 `infra/` → 先等 Owner 確認
5. Wan 可隨時用 Muse 提新功能（idea-intake）；用 branch／PR；Owner merge

## 4. 進行中

- [x] Commit & push PR-004 review fixes 上 `feat/api-read-routes`（更新 PR #5；PR #5 已包含 `docs/api-security-errors`）
- [ ] Owner：GitHub `main` Branch protection（Require a pull request）
- [ ] Owner：如私人 repo，邀請 Wan 做 Collaborator
- [ ] Owner merge PR-004（PR #5 `feat/api-read-routes`）；本機 `002_api_error_logs.sql` 已 migrate，可直接 `npm run dev -w @cts/api`
- [ ] PR-005：passwordless email + SSO（Google + Meta 家族 Facebook／Instagram／Meta）。需要 Owner Google Cloud client 同 Meta app id
- [ ] Wan：clone + `npm run dev`（placeholder home 仍然得）

## 5. 已完成

- 2026-12-16：合併 Muse 規格 + Wan 12 項需求文件 + monorepo／infra／mobile 預留骨架
- 2026-12-16：新增 Wan 從 GitHub checkout 指南；Phase 1 review checklist；`main` 已 push
- 2026-12-16：文件化「禁止直接改 main」→ `CONTRIBUTING.md` + `AGENTS.md`
- 2026-12-20：Muse 分享站盤點 + Wanderlog IA → PR https://github.com/codemachine001/cycling_travel_system/pull/2
- 2026-12-21：PR #3 merge（Zod/geo、MySQL、PII、SSO、ERD）

## 6. 其他 agent 開工

1. 讀：本檔 → `AGENTS.md` → `CONTRIBUTING.md` → `docs/README.md`
2. **禁止 commit／push `main`。**
3. PR-002／003 完成後下一件係 **PR-004** API read。唔好先做 planner 引擎、CDK、`apps/mobile`、live 救助。
4. UI：Wanderlog Home / `/guides` / 左文右地圖（PR-007，等 PR-004）。
5. 本機 DB：`npm run db:up` → `npm run db:migrate`（見 `packages/db/README.md`）

順序：PR-002 shared → PR-003 MySQL → **PR-004 API read** → 並行 PR-006 種子同 PR-007 Home+Guides。

## 7. Agent 交接記錄

### 2027-01-02 — Antigravity — PR-004（PR #5）Code Review 結論與修補

**整體評價：** 原先 PR-004 的架構方向完全正確——middleware 順序、Zod 邊界驗證、`X-Request-Guid`、`AppError` 標準錯誤格式、`api_error_logs` 及 parameterized SQL 都對齊 `docs/design/api-security-and-errors.md`。但在實機 MySQL 8.4 與邊界情況檢查中發現以下問題，已全部在 `feat/api-read-routes` 上修補並驗證：

| 嚴重度 | 發現問題 | 原因／影響 | 已做修改（檔案） |
| --- | --- | --- | --- |
| High | `GET /api/v1/routes` 在 MySQL 8 prepared statement 下 `LIMIT ? OFFSET ?` 傳 JS `number` 會出錯 | `mysql2` `execute()` 在 MySQL 8 會拋 `ER_WRONG_ARGUMENTS`；mock DB 測試無法發現 | 改傳 `String(q.pageSize), String(offset)`，並以實機 MySQL 8.4 驗證通過（`apps/api/src/routes/catalog.ts`） |
| High | POI `score_date`（MySQL `DATE`）在 UTC+8 時區偏移一日（`2026-12-20` 變 `2026-12-19`） | 實機 smoke test 捉到：`mysql2` 預設將 `DATE` 轉成本地午夜 `Date`，再轉 ISO UTC 會減一日 | `createPool` 加 `dateStrings: ["DATE"]`，配合 `formatDateOnly` 固定輸出 `YYYY-MM-DD`（`apps/api/src/db.ts`、`catalog.ts`） |
| Medium | 未發佈 region／city 的路線可經 `/routes`、`/routes/:slug`、`/:slug/geojson` 洩漏 | 查詢只過濾 `rt.status = 'published'`，漏咗 `c.is_published = 1 AND reg.is_published = 1` | 喺 `/routes` 同 `loadPublishedRoute` 補齊 published 過濾（`apps/api/src/routes/catalog.ts`） |
| Medium | 記憶體 rate limiter `buckets` Map 只增不減 | 長期運行（ECS）會因不同 IP 累積造成記憶體洩漏 | 加入過期 bucket 惰性清理，無需常駐 timer（`apps/api/src/middleware/rateLimit.ts`） |
| Medium | 壞 JSON body 回 500 `INTERNAL_ERROR` | `AppError.fromUnknown` 未識別 `express.json()` 的 `entity.parse.failed`／`entity.too.large` | 映射為 `400 VALIDATION_ERROR`／`413 VALIDATION_ERROR`，避免污染 `api_error_logs`（`apps/api/src/errors.ts`） |
| Medium | `/readyz` 重複限流；`/routes/healthz` 類路徑會意外繞過限流 | Global limiter 用 `req.path.endsWith("/healthz")` 且未略過 `/readyz` | 改用精確比對 `/api/v1/healthz` 同 `/api/v1/readyz`，令 `/readyz` 單獨受 30/60s 限制（`apps/api/src/app.ts`、`routes/health.ts`） |
| Low | Route detail 缺地圖欄位、`bounds` 未安全 parse、`geojson` 多一次 subquery | Architecture 規格需要 `countryCode` + `map.defaultProviderHint` 俾 PR-008 用；`detail.id` 已經載入 | 補齊 `countryCode`、`map: { defaultProviderHint, bounds }`、`parseBounds`，`geojson` 改用 `WHERE route_id = ?` 傳 `detail.id`（`catalog.ts`） |
| Low | `errorHandler` fallback GUID 不一致 + `DB_UNAVAILABLE` 重複寫 DB log | `persistError` 傳 `req.requestGuid` 而非 fallback；DB 斷線時再 INSERT log 只會噴錯 | 傳入已解析嘅 `requestGuid`，並略過 `DB_UNAVAILABLE` 寫入 DB（`apps/api/src/middleware/errorHandler.ts`） |
| Low | `npm run start` 失效 & `Dockerfile` 用 `npx` | `@cts/shared` export `./src/index.ts`，原生 `node dist/index.js` 跑唔起；容器內 `npx` 依賴解析風險高 | `package.json` `start` 改 `tsx src/index.ts`；`Dockerfile` 改直接行 `/app/node_modules/.bin/tsx`（`apps/api/package.json`、`apps/api/Dockerfile`） |
| Low | 測試覆蓋率不足（原本 5 項） | 未覆蓋 `/readyz`、`/cities`、`/routes` 篩選分頁、`/:slug`、`/:slug/geojson`、壞 JSON、`api_error_logs` | 擴展至 12 項測試（`apps/api/src/app.test.ts`） |

**給下一個 Agent（PR-005+）嘅注意事項：**
1. **MySQL 8 + `mysql2` `execute()`：** `LIMIT ? OFFSET ?` 一律傳字串整數；`DATE` 欄位已靠 `dateStrings: ["DATE"]` 保護，唔好移除。
2. **實機驗證：** 每次改 SQL 或 DB pool，除咗 mock unit test，最好對本地 Docker `cts-mysql`（MySQL 8.4）跑一次實測。
3. **Published 一致性：** 所有公開 read query 都要同時檢查 `reg.is_published = 1`、`c.is_published = 1`、`rt.status = 'published'`。
4. **PR-005（Auth）可直接重用：** `createRateLimiter`、`AppError`（已有 `UNAUTHORIZED`/`FORBIDDEN`/`CONFLICT`）、`express.json` 錯誤處理同 `api_error_logs`。

**驗證結果：**
- 本機已執行 `npm run db:migrate`（套用 `002_api_error_logs.sql`）。
- 實機 MySQL 8.4 smoke test 全過（`healthz`/`readyz`/`regions`/`cities`/`routes` 篩選分頁/`routes/:slug`/`geojson`/unpublished 隱藏/`api_error_logs` 寫入，測試資料已清除）。
- `npm run lint`、`npm run typecheck`、`npm run build`、`npm run test`（39/39：shared 17 + db 10 + api 12）全過。
- **下一步：** Owner merge PR #5 → 進入 PR-005（Auth）或並行 PR-006（Seed）＋ PR-007（Web）。

### 2027-01-02 — Owner Desktop AI（Grok Build）— 核對並推送 PR-004 review 修補

- 核對 Antigravity 修補同 handoff 清單一致（LIMIT 字串、DATE、published 過濾、rate-limit sweep、壞 JSON、readyz、map/bounds、error log、tsx start、12 tests）
- `npm run typecheck -w @cts/api` 同 `npm run test -w @cts/api`（12/12）通過
- 已 commit + push `feat/api-read-routes` 更新 https://github.com/codemachine001/cycling_travel_system/pull/5

### 2026-12-21 — Owner Desktop AI — API security/error design

- 做咗：`docs/design/api-security-and-errors.md`；migration `002_api_error_logs.sql`
- 鎖定：rate limit + `X-RateLimit-*`；JSON XSS 頭；parameterized SQL；`X-Request-Guid`；標準 `{ error }`；錯誤入 DB
- 下一個：PR-004 實作 Express routes

### 2026-12-21 — Owner Desktop AI — PII encrypt + passwordless/social reserve

- 做咗：email／display_name AES-256-CBC+IV；`email_hash` HMAC 支援搜尋；`password_hash` 可空；`user_identities`、`email_challenges`；`docs/product/auth-pii.md`
- 若本地已跑舊 001：`docker compose down -v` 再開
- 未做：真正寄 magic link、OAuth callback（PR-005）

### 2026-12-21 — Owner Desktop AI（Grok Build）— PR-002 + PR-003

- 做咗：`packages/shared` Zod（RouteContent／TrackGeojson／POI）+ WGS-84↔GCJ-02 測試；`packages/db` `001_init.sql` + mysql2 migrate runner
- branch：`feat/shared-zod-geo-db`
- 未做：Express 讀 API（PR-004）、seed、地圖 UI
- 下一個：PR-004

### 2026-12-20 晚 — Owner Desktop AI（Grok Build）— 今日收工交接

- 做咗：clone repo；盤點 Muse 分享站；寫 docs 三份；Owner 確認 Wanderlog 佈局；開 **PR #2**（仍 **open / 未 merge**）
- 本機 path：`C:\Users\wyman\OneDrive\Documents\Projects\cycling_travel_system`；工作 branch：`docs/muse-prototype-inventory`
- 未做：merge PR #2、branch protection、任何 TypeScript 業務、種子 GPX、deploy
- **明日第一件：** merge PR #2 → 新 branch 做 **PR-002 `packages/shared`**
- 唔好：直接改 `main`；抄 Muse HTML；做 live planner／救助／infra

### 2026-12-16 — Owner Desktop AI（Grok Build）

- 做咗：合併 Muse docs、Wan requirements、架構保留、repo 骨架（web/api/mobile/infra）
- 未做：可運行 UI／API 實作、CDK 完整 stack、真實種子路線
- 下一個：繼續 PR-002 或最小 `npm run dev` web shell
