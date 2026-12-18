# 從 GitHub 攞專案（俾 Wan／Muse）

> Wan 唔使識 IT。**先等 Owner 確認 GitHub 已有程式**，再將下面提示貼俾 Muse。

## 給 Wan 嘅一句話

請 Muse 幫你：

1. 登入／連接 GitHub（如需要）  
2. Clone 呢個私人／公開 repo  
3. 安裝依賴並開本機預覽  

**Repo 網址：** `https://github.com/codemachine001/cycling_travel_system.git`

---

## Muse 專用提示（複製貼上）— 第一次攞專案

```text
我係 Wan，唔識 IT。請用繁體中文一步步帶我從 GitHub 攞 cycling_travel_system 專案並開本機預覽。

Repo：https://github.com/codemachine001/cycling_travel_system.git

請你做：
1. 確認我呢部機／虛擬機有 git。冇就用最簡單方法裝，並教我點確認（git --version）。
2. 揀一個容易搵嘅資料夾（例如 Documents 或 Desktop 底下），執行：
   git clone https://github.com/codemachine001/cycling_travel_system.git
3. 如果 clone 要登入 GitHub：用瀏覽器登入或 GitHub 提示你嘅方法；唔好把密碼寫入檔案。
4. 進入專案資料夾：cd cycling_travel_system
5. 確認已安裝 Node.js 20+（node -v）。未裝就幫我裝。
6. 執行：npm install
7. 執行：npm run dev
8. 叫我用瀏覽器打開 http://localhost:3000
9. 每一步用繁體中文講清楚而家做緊咩、要撳咩、失敗點睇錯誤。
10. 唔好部署上正式網站、唔好開收費雲、唔好改 infra/、AWS、真實密碼／.env 秘密。
11. **重要：之後任何改檔都要開新 git branch，唔好直接 commit／push 去 main。** 見 CONTRIBUTING.md。
12. 成功後更新 handoff.md「進行中／已完成」：寫明本機路徑同預覽是否成功（如果要改 handoff，先 checkout -b docs/… 再開 PR）。

如果 git clone 話 repo 係空嘅或 404：停低，叫我聯絡 Owner（文仔）先 push 程式上 GitHub。
```

---

## Muse 專用提示 — 之後更新（已 clone 過）

```text
請幫我更新 cycling_travel_system 並再開預覽（我唔識 IT）。用繁體中文一步步講。

1. 打開我之前 clone 嘅專案資料夾（有 package.json、apps/、handoff.md）。
2. 執行：git checkout main && git pull
3. 執行：npm install
4. 執行：npm run dev
5. 叫我打開 http://localhost:3000
6. 唔好部署、唔好改 infra/ 同秘密。
7. 如果要改任何檔案（包括 handoff.md）：先 git checkout -b <type>/<name>，改完 push branch 再開 PR 入 main；**禁止直接改 main**。
8. 只預覽、無改檔就唔使開 branch；喺 handoff 口頭交代即可，或者開 docs branch 更新。
```

---

## Owner 要先做（否則 Wan clone 唔到內容）

本機 `D:\web_project\src\myprj\trips\repo` 而家如果 **未 commit／未 push**，GitHub 仍然係空。Owner 需要：

1. `git add` + `git commit` 骨架  
2. `git push -u origin main`  
3. （如私人 repo）Settings → Collaborators → 邀請 Wan 嘅 GitHub 帳號  

完成後再叫 Wan 貼上面「第一次攞專案」提示俾 Muse。

## 相關文件

- 本機預覽細節：`docs/runbooks/preview-for-wan.md`  
- 內容／功能點樣交：`docs/runbooks/muse-content-workflow.md`  
- Agent 規則：`AGENTS.md`、`handoff.md`
