# Git Daily

**一行指令，看懂 Git。** 互動式 Git 中文教學：在瀏覽器裡的模擬終端機輸入指令，同時看工作目錄、暫存區和分支圖即時變化。

🌐 **https://gitdaily.pages.dev**

Git Daily 是給 Git 初學者的繁體中文教學網站。不用安裝、不用註冊，打開就能練習；學習進度只存在你自己的瀏覽器裡。

## 內容

| 頁面 | 網址 | 說明 |
|------|------|------|
| 首頁 | `/` | 一屏介紹，接著上次的進度繼續下一關。 |
| 指令手冊 | `/reference/<指令>` | 29 篇文章，每個指令一篇：它做什麼、什麼時候用、Git 內部發生了什麼，附語法、實際輸出和常見錯誤。 |
| 闖關學習 | `/game` | 38 個情境關卡。在模擬終端機輸入指令，右邊即時畫出工作流程、提交歷史和分支圖。過關有 XP 和成就。 |
| 測驗 | `/practice` | 選擇題和手寫題，每回合可選 5、10 或 20 題。答錯的題目會自動收進筆記。 |
| 筆記 | `/notes` | 兩個分頁：**收藏**（想再讀的指令）和 **錯題**（可以重練單題或全部）。 |

桌面版的首頁、闖關、測驗和筆記都固定在一屏內，不需要上下捲動；手機版則是一般捲動。支援淺色和深色模式。

## 技術

- [Astro](https://astro.build) 5：所有頁面在建置時預先產生成靜態 HTML，有各頁自己的 title、description、canonical、Open Graph 和 sitemap。
- [Vue](https://vuejs.org) 3（Astro islands）：闖關、測驗、筆記等互動部分在瀏覽器執行。
- 內建的 Git 模擬引擎（`src/composables/useGitEngine.js`）：不連真的 Git，只在記憶體裡模擬儲存庫狀態。
- 進度、收藏、錯題和主題都存在 `localStorage`，沒有後端、沒有資料庫。
- 字型：Playfair Display、Noto Serif TC（思源宋體）、IBM Plex Mono。
- Logo 和 favicon 是用 Playfair Display 的字形輪廓重畫的 SVG。

## 本機開發

需要 Node.js 18.20 以上。

```bash
npm install
npm run dev      # 開發伺服器 → http://localhost:5173
npm test         # 單元測試（node --test）
npm run build    # 輸出靜態網站到 dist/
npm run preview  # 預覽建置結果
```

建置正式版時，用 `SITE_URL` 指定網域，canonical 網址、`robots.txt`、sitemap 和分享預覽圖的網址才會正確（沒設的話預設是 `https://gitdaily.pages.dev`）：

```bash
SITE_URL=https://your-domain npm run build
```

## 部署

目前部署在 Cloudflare Pages，連接這個 GitHub repo 的 `main` 分支，每次 push 會自動重新建置。

| 設定 | 值 |
|------|----|
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| 環境變數 | `SITE_URL` = 正式網址 |

舊網址的轉址寫在 `public/_redirects`（`/reference` → `/reference/git-init`，`/favorites`、`/mistakes` → `/notes`）。

## 專案結構

```
src/
├── pages/          每個網址一個 Astro 檔（另有 404 和 robots.txt）
├── layouts/        Base.astro：SEO <head>、導覽列、頁尾、主題與捲動動畫
├── views/          頁面層級的 Vue 元件（Home、Game、Practice、Notes…）
├── components/     SiteNav、SiteFooter、Terminal、GitDailyLogo、challenge/*
├── composables/    useStore（localStorage）、useGitEngine（Git 模擬）等
├── data/           commands（手冊）、challenges（關卡）、drills（測驗題）、referenceStories
├── seo.js          各頁的 title 和 description、網站網址
└── style.css       設計變數、共用元件、深色模式
public/             favicon、og.png（分享預覽圖）、_redirects
tests/              node --test 單元測試
```

## 新增內容

- **新指令手冊**：在 `src/data/commands.js` 加一筆。頁面和 sitemap 會自動產生；想要有專屬的小故事，再到 `src/data/referenceStories.js` 補一段，沒補的話會用預設內容。
- **新關卡**：在 `src/data/challenges.js` 的 `entries` 加一列（編號、章節、標題、指令、說明），並在同一個檔案裡補上這一關的初始儲存庫狀態。
- **新測驗題**：在 `src/data/drills.js` 加一筆。`modes` 決定它能出現在選擇題、手寫題或兩者。

加完之後跑 `npm test`，測試會檢查資料格式和頁面結構。
