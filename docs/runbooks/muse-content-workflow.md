# Muse content workflow（Wan 草稿 → Owner 合併）

## Swimlane

| 角色 | 工具 | 可做 | 唔好做 |
| --- | --- | --- | --- |
| Wan | Meta Muse | 改 `docs/product/**`、`content/routes/**`、更新 `handoff.md` | 部署、收費服務、改秘密 |
| Owner | GitHub + Desktop AI / Muse Code | merge、seed、測試、AWS | — |
| Muse Code | Owner only | 實作 `apps/**`、`packages/**` | 未經要求改 `infra/`、auth crypto、secrets |

## 加一條路線（Phase 1）

1. Wan 同 Muse 講路線構想。
2. Muse 建立：
   - `content/routes/<city>/<slug>.md`（metadata + waypoints 表）
   - 同目錄 sibling `<slug>.gpx` 或 `<slug>.geojson`（**必需要有 track** 先可 published）
3. 交俾 Owner（PR 或檔案）。
4. Owner：`npm run seed` → 檢查 list/detail → merge。

## 提新功能

1. 用 `docs/product/idea-intake.md` 模板。
2. 對照 `docs/product/wan-content-requirements.md` 揀 phase。
3. Owner 決定是否開實作 PR。

## Forbidden paths（Muse Code／自動 agent）

未經 Owner 明確要求，唔好改：

- `infra/**`
- `.github/workflows/**` 生產部署 secrets
- auth 加密／JWT secret 處理
- `.env` 真實值（只可改 `.env.example` 說明）
