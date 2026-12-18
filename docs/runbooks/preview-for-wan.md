# 本機預覽說明（俾 Wan／Muse）

> Wan 唔使識 IT。  
> **第一次**請先跟：`docs/runbooks/checkout-from-github-for-wan.md`（從 GitHub clone）。  
> 已經有專案資料夾之後，先用下面提示開預覽。

## Muse 專用提示（複製貼上）— 已有專案時開預覽

```text
請幫我在本機預覽 cycling_travel_system 專案（我唔識 IT）。

步驟：
1. 如果我仲未有專案：先按 docs/runbooks/checkout-from-github-for-wan.md 做 git clone。
2. 確認已安裝 Node.js 20 或以上；未安裝就用最簡單方法幫我裝，並教我點確認（node -v）。
3. 打開 repo root（有 package.json、apps/、docs/、handoff.md 嗰層）。
4. 喺 root 執行：npm install
5. 啟動預覽：npm run dev
6. 用瀏覽器打開你顯示嘅網址（通常 http://localhost:3000）
7. 用繁體中文逐步告訴我：而家做到邊步、要撳咩、失敗點睇錯誤。
8. 唔好部署上正式網站、唔好開收費雲服務、唔好改 infra/、AWS、密碼、.env 真實秘密，除非我明確要求。
9. **禁止直接改 main**：若要改檔（包括 handoff.md），先 git checkout -b …，push 後開 PR。見 CONTRIBUTING.md。
10. 做完更新 handoff.md（喺 branch 上）：預覽指令、成功與否、下一步。
```

## Owner 預覽（完整本地：API + MySQL）

```bash
# 需要 Docker Desktop
npm install
npm run db:up          # docker compose MySQL
npm run db:migrate
npm run seed           # 當有 content 之後
npm run dev            # web + api via turbo
```

Web: `http://localhost:3000`  
API health: `http://localhost:4000/api/v1/healthz`

## 限制

- 未配置高德／Google key 時，大陸地圖可能顯示「地圖暫不可用」。
- Phase 1 早期可能只有 web shell；功能會隨 PR 增加。
- 正式 AWS 部署只由 Owner 操作（見 `docs/runbooks/deploy.md`）。
