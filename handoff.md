# handoff.md — AI agent 交接

任何 agent（Wan 手機 Muse、Owner Desktop AI）開工前先讀；做完要更新。

## 1. 專案係咩

- 單車旅行／悠閒騎行平台：網站 + API + AWS；稍後 **Apple／Android**（`apps/mobile` 已預留）。
- Phase 1：深圳＋香港策展路線瀏覽、地圖、內容 Git 種子。
- 產品規格：`docs/product/FEATURE-SPEC.md`、`docs/product/wan-content-requirements.md`
- Phase 1 檢視清單：`docs/product/phase-1-review-checklist.md`
- 架構：`docs/design/cycling-travel-system-architecture.md`
- Agent 規則：`AGENTS.md`

## 2. 而家狀態（2026-12-16）

- GitHub repo：`https://github.com/codemachine001/cycling_travel_system.git`
- 已合併：Muse lean 產品文件 → `docs/product/`；架構設計 → `docs/design/`
- 已建立 monorepo 骨架：`apps/web`、`apps/api`、`apps/mobile`（預留）、`packages/*`、`infra/`、`content/routes/`
- 可運行 Next／Express 業務程式仍待後續 PR 填入
- Hosting：AWS（Amplify web + ECS API + RDS）；見 `infra/`、`docs/runbooks/deploy.md`
- Wan 本機預覽提示：`docs/runbooks/preview-for-wan.md`

## 3. 規則（摘要）

1. 開工讀本檔 + `AGENTS.md` + 相關 `docs/product/*`
2. Branch／PR；唔好亂改 main
3. 唔作假評分／價錢／熱門
4. 收費、部署、刪資料、改 `infra/` → 先等 Owner 確認
5. Wan 可隨時用 Muse 提新功能（idea-intake）；Owner merge

## 4. 進行中

- [ ] **Owner：push `main` 上 GitHub**（本機已 commit `5059f23`；push 因帳號 `vcoitcode` 對 `codemachine001/cycling_travel_system` 無寫入權限而失敗）
- [ ] Owner：用 `codemachine001` 登入 push，或把 `vcoitcode` 加成該 repo 嘅 write collaborator
- [ ] Owner：如私人 repo，邀請 Wan 做 Collaborator
- [ ] Wan：用 Muse 跟 `docs/runbooks/checkout-from-github-for-wan.md` clone，再預覽
- [ ] Owner／Desktop AI：繼續 PR-002+（shared／DB／地圖等）

## 5. 已完成

- 2026-12-16：合併 Muse 規格 + Wan 12 項需求文件 + monorepo／infra／mobile 預留骨架
- 2026-12-16：新增 Wan 從 GitHub checkout 指南 `docs/runbooks/checkout-from-github-for-wan.md`
- 2026-12-16：本機 root commit `5059f23`（尚未成功 push）

## 6. 下一步

1. Owner push `main` 上 GitHub
2. Wan clone + `npm run dev`（Muse 帶路）
3. Shared Zod + geo helpers（PR-002）
4. Local MySQL + API read（PR-003/004）
5. SZ／HK 種子路線（PR-006）

## 7. Agent 交接記錄

### 2026-12-16 — Owner Desktop AI（Grok Build）

- 做咗：合併 Muse docs、Wan requirements、架構保留、repo 骨架（web/api/mobile/infra）
- 未做：可運行 UI／API 實作、CDK 完整 stack、真實種子路線
- 下一個：繼續 PR-002 或最小 `npm run dev` web shell
