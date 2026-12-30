# 旅日和 · Google Sheets 旅行手帳

## 檔案結構

```text
trip/
├── Code.gs                 Google Apps Script 後端
├── index.html              網站入口
├── style.css               手機、桌面與深淺色樣式
├── app.js                  行程、地圖、設定、離線資料與範例
├── manifest.json           PWA 名稱、圖示及顯示模式
├── sw.js                   網站靜態檔案快取
├── assets/
│   ├── fuji.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   └── kyoto.webp
├── vendor/                 Leaflet 1.9.4 與 BSD 授權
│   ├── leaflet.js
│   ├── leaflet.js.map
│   ├── leaflet.css
│   ├── images/
│   └── LICENSE
├── tests/                  選用的本機測試
│   ├── core.cjs
│   └── browser.cjs
├── .nojekyll
├── .gitignore
└── README.md
```

## 部署 Google Apps Script

1. 建立一份只有一個分頁的總控表。複製下方第一段到 A1，將第二欄換成你的行程試算表網址或 ID。請勿將範例的佔位文字原樣當作網址。
2. 在每份行程試算表，依旅行順序建立日期分頁，例如 `1/14(三)`、`1/15(四)`。把第二段複製到各分頁的 A1，依需要填寫內容。部署 GAS 的帳號必須能讀取總控表和各份行程表。
3. 開啟 [Apps Script](https://script.google.com/)，建立新專案，把 `Code.gs` 全文貼入，存檔。在左側「專案設定 → 指令碼屬性」新增 `MASTER_SHEET_ID`，值是總控表的完整網址或 ID。
4. **個人使用建議在部署前設定私人模式**。再新增一個指令碼屬性 `TRIP_KEY`，填入由密碼管理工具產生、至少 24 個字元的隨機值。將它保存在自己裝置的密碼管理工具。只有你自己的部署才應收到金鑰。
5. 按「部署 → 新增部署作業 → 網頁應用程式」。執行身分選「我」，誰可以存取選「任何人」，完成 Google 授權並複製結尾為 `/exec` 的網址。此方式讓 GitHub Pages 的網頁可以直接呼叫 API。如果學校或公司帳號不提供匿名存取，需要使用符合管理員規範、支援此部署方式的帳號。部署步驟可查閱 [Google 網頁應用程式文件](https://developers.google.com/apps-script/guides/web)。
6. 網站右上角開啟「設定」，貼上 `/exec` 網址與你設定的金鑰，按「儲存設定」。只填 GAS 連線資料會載入總控表。另填「手動匯入 Google Sheets」可直接打開指定旅程。日後只要在總控表新增資料列，再按網頁右上角的重新整理即可。

### 可直接貼到 A1 的總控表範例

```tsv
行程名稱	試算表ID或網址	狀態
2026 關西自由行	請換成第一份試算表的完整網址	規劃中
東北自由行	請換成第二份試算表的 ID	已完成
```

### 可直接貼到日期分頁 A1 的範例

```tsv
日期	時間	行程	交通	費用	備註	座標	Google Maps 連結
2026/1/14	0840	抵達關西國際機場	台灣虎航 IT210		第一航廈領取行李	34.4355,135.2440	
2026/1/14	0940~1100	HARUKA 前往京都	JR 特急	2200	京都站下車	34.4359,135.2431	
2026/1/14	1130~1230	京都站午餐	步行	1980	【預約1130】林様・2名様	34.9858,135.7588	
2026/1/14	1730~1930	鳥貴族	電車	3200	【預約1730】林様・2名様		https://www.google.com/maps/search/?api=1&query=鳥貴族京都
```

### 讀取權限與 API

| 模式 | 讀取總控表與已登錄旅程 | 匯入總控表外的試算表 |
| --- | --- | --- |
| 設有 `TRIP_KEY` | 以金鑰驗證的 POST | 可匯入部署者有權讀取且包含「行程」欄的試算表 |
| 未設 `TRIP_KEY` | 公開 GET | 拒絕，須先在總控表登錄 |

**未設金鑰時，任何知道部署網址的人均可取得總控表內的旅程、備註與座標，即使原試算表沒有公開分享。** 私人模式的金鑰具備手動匯入權限，不要分享給別人。請勿把金鑰、實際 ID、預約代碼或個人資料寫進公開的 GitHub 儲存庫。

- 公開模式可在網址列測試 `/exec?action=list` 及 `/exec?action=trip&id=SPREADSHEET_ID`。前者回傳 `{ok,trips,warnings}`，後者回傳 `{ok,id,name,status,days,warnings}`，每個分頁有 `title`、`date` 和 `items`。錯誤使用 `{ok:false,code,message}`。
- 私人模式使用相同的查詢參數，改送 POST 和 `text/plain` JSON 內文 `{"key":"你的金鑰"}`。直接用網址列測試會得到 `LOCKED`，這是正常結果。前端不會把金鑰放進 URL 或行程快取，只在目前分頁的 `sessionStorage` 保存。重新開啟 PWA 可能需要再輸入一次金鑰才能同步。
- GAS 以 [ContentService](https://developers.google.com/apps-script/guides/content) 傳回 JSON。前端會跟隨重新導向，不需要自訂授權標頭或 JSONP。若收到 HTML 或連線錯誤，先確認使用正式的 `/exec` 網址，且部署允許匿名呼叫。更新 GAS 程式碼後，從「部署 → 管理部署作業」編輯原部署並發佈新版本，可沿用原網址。

## 部署 GitHub Pages

1. 可直接解壓 `github-pages.zip` 到儲存庫根目錄並上傳內容。若使用完整專案，網站僅需要 `index.html`、`style.css`、`app.js`、`manifest.json`、`sw.js`、`assets/`、`vendor/` 和 `.nojekyll`。不需 npm、打包或編譯。
2. 儲存庫的「Settings → Pages → Build and deployment」選「Deploy from a branch」，選擇網站所在分支與 `/(root)`，再按 Save。配置以 [GitHub Pages 發佈來源說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) 為準。
3. 用手機打開 Pages 提供的 HTTPS 網址。Android 可從瀏覽器選單安裝，iPhone 可從 Safari 分享選單加入主畫面。用主畫面圖示開啟後，再完成連線與快取確認。顯示模式會依裝置支援程度調整。
4. 網站若已發佈，修改前端檔案時請一起遞增 `sw.js` 的 `CACHE` 版本，例如 `v1` 改成 `v2`。若新增必要檔案，請同步更新 `FILES`。試算表內容更新只需重新整理行程。

## 使用與限制

- 直接開啟 `index.html` 可試用內建的關西與東北行程。Service Worker 需要 HTTPS 或 localhost。範例日期、座標、費用與車次供操作測試，出發前請改用自己的資料。
- 預設跟隨系統，右上角可切換深淺色。設定中可改回「跟隨系統」。按「當日費用」或「設定匯率」可修改日圓兌新台幣的換算值，初始 **0.21 只作範例**，未連接即時匯率。留空會隱藏台幣估算。
- 分頁和列按試算表原順序排列。日期可寫 `1/14(三)` 或 `2026/1/14`。年份依序從分頁、日期欄、行程名稱、裝置當年取得。跨年旅行建議填完整日期。網站以裝置當地日期自動選取今天。
- 建議把時間欄設為純文字，或使用 24 小時的試算表時間格式。支援 `840`、`0840`、`08:40`、`1730~1930` 等。間隔從前一項的結束時間算到下一項的開始時間。缺少時間不推算，重疊與少於 10 分鐘會標紅。
- 費用請填單筆日圓金額，可帶千分位、¥ 或円。空白不計。若寫「兩人共 5,000」或其他幣別，會保留原文並提醒未列入統計。費用比較圖可點選，直接回到該日期。
- 備註含「預約」時顯示橙色框線與徽章。重要預約也搜尋「機票」和「CHECK IN」。大字卡使用日文常用句並優先顯示備註指定的預約時間。店名、姓名和備註保持原文。請在備註填妥預約人、日文資訊與人數。
- 座標用 `緯度,經度`。地圖只串接有效座標，虛線代表前後順序。無座標時，優先使用表內 Google Maps 網址，其次以行程名稱搜尋。格式依 [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started)。
- 手動匯入會保存部署網址和標準化後的試算表 ID，不修改來源試算表。匯入的旅程可從設定移除。按「使用範例」會切回內建資料，仍保留原本的離線快取。
- **出發前用預計攜帶的裝置逐一開啟需要的行程**，確認看到最後更新時間，再切飛航模式重開。網站外殼與 Leaflet 由 Service Worker 快取，每趟行程依網站路徑、部署、Trip ID 存在 `localStorage`。沒有快取的行程第一次開啟需要網路。隱私瀏覽、儲存空間不足或清除網站資料可能使快取消失。本機快取為明文，請使用自己的裝置，避免填入護照或付款資料。
- 依 [OpenStreetMap 圖磚政策](https://operations.osmfoundation.org/policies/tiles/)，網站不預下載底圖。離線仍可查看行程、時間、預約卡、費用、座標標記和虛線。底圖與外部導航需要網路。

## 本機測試

一般使用不需要開發工具。若有 Node.js，可在專案根目錄執行 `node tests/core.cjs`，以模擬試算表測試後端與解析函式。安裝 Playwright 與 Chrome 或 Chromium 後，執行 `node tests/browser.cjs` 可測試手機和桌面寬度、API 錯誤、預約、地圖、切換旅程與飛航模式。測試使用本機 HTTP 及模擬 GAS，預設不連接地圖服務。要連線檢查範例底圖時可設定環境變數 `LIVE_MAP=1`。
