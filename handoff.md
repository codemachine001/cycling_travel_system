# handoff.md — AI agent 交接

任何 agent（Wan 手機 Muse、Owner Desktop AI）開工前先讀；做完要更新。

## 1. 專案係咩

- 單車旅行／悠閒騎行平台：網站 + API + AWS；稍後 **Apple／Android**（`apps/mobile` 已預留）。
- Phase 1：深圳＋香港策展路線瀏覽、地圖、內容 Git 種子。
- 產品規格：`docs/product/FEATURE-SPEC.md`、`docs/product/wan-content-requirements.md`
- Phase 1 檢視清單：`docs/product/phase-1-review-checklist.md`
- 架構／PR 計劃：`docs/design/cycling-travel-system-architecture.md`
- **docs 目錄：** `docs/README.md`（規劃散落邊份檔）
- Muse 分享站盤點：`docs/product/muse-prototype-inventory.md`
- **公開網站佈局：** `docs/product/layout-wanderlog-reference.md`（Wanderlog 式 Home／Guides／地圖右欄；內容用 Muse）
- Agent 規則：`AGENTS.md`
- **分支規則：`CONTRIBUTING.md`（禁止直接改 `main`）**

## 2. 而家狀態（2026-12-20）

- GitHub repo：`https://github.com/codemachine001/cycling_travel_system.git`（`main` 已有骨架）
- 已合併：Muse lean 產品文件 → `docs/product/`；架構設計 → `docs/design/`；branching policy
- 2026-12-20：盤點 Wan Muse 分享站「國內騎行路線分享版」→ `docs/product/muse-prototype-inventory.md`（branch `docs/muse-prototype-inventory`）
- 2026-12-20：Owner 選定 Wanderlog 式佈局 → `docs/product/layout-wanderlog-reference.md`
- Phase 1 檢視清單：`docs/product/phase-1-review-checklist.md`（Owner／Wan 簽名欄仍空）
- 已建立 monorepo 骨架：`apps/web`、`apps/api`、`apps/mobile`（預留）、`packages/*`、`infra/`、`content/routes/`
- 可運行 Next／Express 業務程式仍待後續 **PR**（唔好直接喺 `main` 做）
- Hosting：AWS（Amplify web + ECS API + RDS）；見 `infra/`、`docs/runbooks/deploy.md`
- Wan 本機預覽提示：`docs/runbooks/preview-for-wan.md`
- Wan checkout：`docs/runbooks/checkout-from-github-for-wan.md`

## 3. 規則（摘要）

1. 開工讀本檔 + `AGENTS.md` + `CONTRIBUTING.md` + 相關 `docs/product/*`
2. **強制：所有改動用新 branch + Pull Request；禁止直接 commit／push `main`**
3. 唔作假評分／價錢／熱門
4. 收費、部署、刪資料、改 `infra/` → 先等 Owner 確認
5. Wan 可隨時用 Muse 提新功能（idea-intake）；用 branch／PR；Owner merge

## 4. 進行中

- [ ] Owner：喺 GitHub 為 `main` 開 Branch protection（Require a pull request）
- [ ] Owner：如私人 repo，邀請 Wan 做 Collaborator
- [ ] Wan：用 Muse 跟 `docs/runbooks/checkout-from-github-for-wan.md` clone，再預覽
- [ ] Owner／Desktop AI：繼續 PR-002+（shared／DB／地圖等）——**一律新 branch**

## 5. 已完成

- 2026-12-16：合併 Muse 規格 + Wan 12 項需求文件 + monorepo／infra／mobile 預留骨架
- 2026-12-16：新增 Wan 從 GitHub checkout 指南；Phase 1 review checklist；`main` 已 push
- 2026-12-16：文件化「禁止直接改 main」→ `CONTRIBUTING.md` + `AGENTS.md`（本 branch）

## 6. 下一步

1. Owner review／merge `docs/muse-prototype-inventory` PR
2. Owner 開 GitHub branch protection（Require a pull request）
3. Wan clone + `npm run dev`（Muse 帶路）
4. Shared Zod + geo helpers（PR-002，新 branch）
5. Local MySQL + API read（PR-003/004）
6. SZ／HK 種子路線（PR-006）——優先 inventory 入面 Phase 1 seed candidates
7. Owner／Wan 填 `phase-1-review-checklist.md` 簽名

## 7. Agent 交接記錄

### 2026-12-20 — Owner Desktop AI（Grok Build）

- 做咗：讀 Wan Muse 分享站；寫 `docs/README.md`、`docs/product/muse-prototype-inventory.md`；Owner 選定 Wanderlog 佈局 → `docs/product/layout-wanderlog-reference.md`
- 發現：規劃已存在（architecture PR-001…012 + Phase 1 checklist），但冇 docs 目錄；原型資料（47 路線／44 悠閒榜／96 POI／香港馬路圖）之前未入 git
- 未做：可運行 UI／API 實作、CDK 完整 stack、真實種子路線、把 Muse GPX 落入 `content/routes/`
- 下一個：PR-002，或者按 layout spec 做 PR-007 web shell（Home + Guides cards）

### 2026-12-16 — Owner Desktop AI（Grok Build）

- 做咗：合併 Muse docs、Wan requirements、架構保留、repo 骨架（web/api/mobile/infra）
- 未做：可運行 UI／API 實作、CDK 完整 stack、真實種子路線
- 下一個：繼續 PR-002 或最小 `npm run dev` web shell
