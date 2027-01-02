# docs/ — 規劃同操作文件地圖

**結論：專案規劃已經喺 `docs/` 入面，但散落喺幾份檔，冇單一「專案計劃書」檔名。**  
呢份 README 係目錄。Wan 嘅 Muse 原型內容盤點見 `product/muse-prototype-inventory.md`。

開工順序（任何 AI agent）：root `handoff.md` → `AGENTS.md` → `CONTRIBUTING.md` → 下面相關文件。

## 規劃（product + design）

| 檔 | 角色 | 規劃程度 |
| --- | --- | --- |
| `design/cycling-travel-system-architecture.md` | **主計劃**：架構決策、資料模型、API、AWS、Phase 1–3、**PR-001…PR-012 實作順序** | 完整工程計劃 |
| `design/erd-phase-1.md` | **Phase 1 ERD**（同 `001_init.sql` 對齊） | DB 設計圖 |
| `design/api-security-and-errors.md` | Rate limit、XSS、SQLi、`X-Request-Guid`、錯誤 envelope、`api_error_logs` | API 安全（PR-004） |
| `product/phase-1-review-checklist.md` | Phase 1 驗收清單（等 Owner／Wan 簽名） | 驗收計劃 |
| `product/wan-content-requirements.md` | Wan 12 項需求 → 階段對照 | 產品範圍計劃 |
| `product/FEATURE-SPEC.md` | Muse 功能規格（長遠產品願景） | 產品願景 |
| `product/content-model.md` | 路線／POI／用戶／救助內容模型 | 數據規劃 |
| `product/muse-prototype-inventory.md` | **2026-12-20 由 Muse 分享站抽出嚟嘅畫面、資料同規則** | 原型盤點（補規劃缺口） |
| `product/layout-wanderlog-reference.md` | **公開網站 IA**：Home / Guides / Detail / Planner（Wanderlog 佈局 + Muse 內容） | UI 方向（Owner 選定） |
| `product/auth-pii.md` | 會員 PII AES-256-CBC、email_hash 支援查詢、無密碼電郵註冊、社交登入 | Auth / PII（Owner 選定） |
| `product/idea-intake.md` | Wan 隨時加功能嘅模板 | 變更流程 |
| `product/features-muse-notes.md` | Muse 早期功能筆記（planner／最愛／匯出／UGC） | 歷史筆記 |
| `product/source-code-principles.md` | Muse HTML 只係快照，Git 先係正式 source | 原則 |
| `product/hosting-options-muse.md` | 早期 hosting 比較（已被 AWS 決策取代，留作背景） | 已過時候選 |
| `product/AI-PROMPT-FOR-OWNER.md` | 早期俾文仔 agent 嘅 prompt | 歷史 |

## 操作（runbooks）

| 檔 | 對象 |
| --- | --- |
| `runbooks/checkout-from-github-for-wan.md` | Wan 第一次 clone |
| `runbooks/preview-for-wan.md` | Wan／Muse 本機預覽 |
| `runbooks/muse-content-workflow.md` | 加路線：branch → `content/routes/` → PR |
| `runbooks/local-dev.md` | Owner 本機（Node + Docker MySQL） |
| `runbooks/deploy.md` | Owner AWS 部署 |
| `runbooks/START-HERE-muse-github.md` | 早期開 GitHub 步驟（大部分已完成） |

## 規劃入面有咩／未有咩

**已有**

- 產品定位、Phase 1 範圍同明確非目標
- 技術棧、monorepo、API、auth、地圖供應商、內容寫入路徑
- 分 PR 嘅實作路線圖（PR-002 起）
- 多人／多 AI 分工同禁止直接改 `main`

**今次盤點先補**

- Muse 分享站實際畫面同資料量（47 條目錄路線、44 條悠閒榜、96 個策展 POI、香港馬路圖等）
- 原型功能 → Phase 1／1.5／2 對照表（見 inventory）

**仍然未有（刻意）**

- 甘特圖／日期 deadline
- 預算批核表（成本數量級喺 architecture 文件）
- Phase 1 checklist 簽名（Owner／Wan 欄空白）
