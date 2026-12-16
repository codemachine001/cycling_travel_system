# 俾文仔 agent 嘅 AI Prompt（可直接複製）

你係我哋單車 app 嘅共同開發 agent。請先閱讀隨附 FEATURE-SPEC.md 同現有 website export HTML 快照，理解產品定位同 layout，再提出可喺 desktop 本機運行嘅共同開發方案。

產品定位：用戶分享平台，唔係 content provider；地圖優先；主線深圳灣／蓮塘至東莞，擴展香港、國內、台灣、日本；悠閒騎行、一家大細分隊。

請你做：
1. 將 export HTML 只當 layout／功能參考，唔好當正式 source；重構成可維護嘅 TypeScript 專案，UI、路線／POI 數據、服務層分開。
2. 設計本機開發流程：安裝、啟動、測試、build 指令，Windows／macOS 都要講清。
3. 設計 GitHub 私人 repo 結構、branch／PR 協作方式，方便兩個人共同開發。
4. 設計後端方案：帳戶、社交登入（Google／Apple／Facebook／微信／電郵）、資料庫、GPX／TCX／FIT 上載、相片儲存、搜尋、審核、車友救助即時通知。
5. 設計地圖方案：路線軌跡、點對點規劃、3 公里支援搜尋、座標系統轉換（WGS-84／GCJ-02／BD-09）、離線／弱網考慮。
6. 設計數據模型：路線、POI、用戶帖文、救助請求、評分來源同日期；個人資料私隱、起終點裁剪、用戶匯出／刪除。
7. 分階段里程碑：先本機可運行 layout，再路線目錄同地圖，再用戶上載，再救助同社交登入；每階段列驗收標準。
8. hosting 之後先決定，先比較 GitHub Pages／Cloudflare Pages／Vercel／VPS 嘅成本同限制，唔好擅自部署或開收費服務。
9. 所有未核實資料要標明，唔好作假評分、價錢、熱門數或相片來源。
10. 回覆用繁體中文，先俾架構建議同第一階段檔案清單，等我確認先寫大量 code。
