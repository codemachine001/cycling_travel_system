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

## 2. 而家狀態（2026-12-21）

- GitHub：`https://github.com/codemachine001/cycling_travel_system.git`
- **本機 clone：** `C:\Users\wyman\OneDrive\Documents\Projects\cycling_travel_system`
- `main`：PR #3 已 merge（shared Zod/geo + MySQL + PII/SSO + ERD）
- **進行中：** `feat/api-read-routes` — PR-004 Express 讀 API（GUID／rate limit／標準錯誤／regions／routes）
- 可運行 Next／Express 業務仍未做；`content/routes/` 種子仍空
- Hosting 計劃：AWS Amplify web + ECS API + RDS `ap-southeast-1`（未 deploy）

## 3. 規則（摘要）

1. 開工讀本檔 + `AGENTS.md` + `CONTRIBUTING.md` + 相關 `docs/product/*`
2. **強制：所有改動用新 branch + Pull Request；禁止直接 commit／push `main`**
3. 唔作假評分／價錢／熱門
4. 收費、部署、刪資料、改 `infra/` → 先等 Owner 確認
5. Wan 可隨時用 Muse 提新功能（idea-intake）；用 branch／PR；Owner merge

## 4. 進行中

- [ ] Owner merge `docs/api-security-errors`；本機 `npm run db:migrate`（002）
- [ ] Owner：GitHub `main` Branch protection（Require a pull request）
- [ ] Owner：如私人 repo，邀請 Wan 做 Collaborator
- [ ] Owner merge PR-004 `feat/api-read-routes`；本機 `npm run db:migrate`（002）後 `npm run dev -w @cts/api`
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
