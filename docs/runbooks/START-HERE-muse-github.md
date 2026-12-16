# START-HERE — 開 GitHub 私人 repo（5 分鐘）

> 目標：`handoff.md` 要喺 repo **最外層（root）**，唔係入面再套一層資料夾。任何 AI 開工前先讀佢。

## 方法 A：Wan 連接 GitHub 俾 Muse（手機最方便）
1. 撳 Muse 俾你嘅 GitHub 連接卡登入授權。
2. 授權後揀／建立私人 repo，俾 Muse 存取嗰個 repo。
3. 話 Muse「已連接」，Muse 會 push 呢個 project、之後用手機叫佢做嘢，佢每次更新 `handoff.md`。

## 方法 B：自己／文仔手動上載（唔使等連接）
1. GitHub → New repository → 名例如 `gba-cycling-app` → **Private** → Create。
2. 解壓 `gba-cycling-github-lean.zip`。
3. Repo 頁 → Add file → Upload files → 將解壓出嚟嘅**所有檔案同資料夾**（`handoff.md`、`README.md`、`START-HERE.md`、`.gitignore`、`docs/`、`src/`、`data/`）拖入去 → Commit changes。
   - ⚠️ 唔好將成個外層資料夾拖入去，否則 `handoff.md` 唔會喺 root。
   - ⚠️ 唔好上載 `website-export-snapshot.html`（約 33MB）：GitHub 網頁上載每檔上限 25MB，會失敗，仲會令 repo 變肥。佢只係 layout 快照，另行俾文仔睇就得，唔入 git（已寫入 `.gitignore`）。
4. Settings → Collaborators → Add people → 入文仔 GitHub username 邀請。
5. 文仔 Desktop AI 開工第一句：「先讀 root 嘅 handoff.md 同 docs/FEATURE-SPEC.md，按 handoff 規則做，做完更新 handoff.md。」

## 之後點分工
- Wan：手機 Muse 講需求 → Muse 改 code／文件 → 更新 `handoff.md` 進行中／已完成／下一步 → push／PR。
- 文仔：Desktop AI pull 最新 → 讀 `handoff.md` → 用 branch 做 → 更新 `handoff.md` → PR。
- 涉及收費、部署、公開、邀請人、刪資料：先等 Wan／文仔確認（見 handoff 規則 9）。
