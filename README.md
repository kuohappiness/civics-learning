# 公民學習網（civics-learning）

國中社會 1上 第三篇「公民身分及社群」互動學習網頁，以電腦瀏覽為主。

## 打開方式
直接用瀏覽器開 `index.html`；或開啟 GitHub Pages（Settings → Pages → 從 main 分支根目錄發布）。

## 資料夾
| 路徑 | 內容 |
|---|---|
| `index.html` | 版面、樣式、載入各課資料 |
| `js/app.js` | 共用程式：課文地圖、導讀、互動工具、情境練習、比較卡、我的弱點 |
| `data/l0N.js` | 每一課一個檔案，呼叫 `CH.push({...})` |
| `docs/` | 課文大綱、考卷分析、架構規劃 |

## 新增一課
1. 複製 `data/l01.js` 改內容（`no`、`map`、`read`、`practice`、`cards`、`sorters`、`home`、`tags`）
2. 在 `index.html` 加一行 `<script src="data/l0N.js"></script>`

互動工具 `tool` 可用 `'sort'`（分類題，搭配 `sorters`）或 `'tree'`（第 3 章親屬家族樹）。

## 題庫、錯題本與儲存
- **📚 題庫總覽**（`#bank`）：每一課的情境題、做過、錯過、今天要複習、已熟練，一張表看完；可下載／匯入備份檔。
- **📕 錯題本**（`#wrong`）：情境練習第一次選錯的題目永久保留（錯幾次、錯因、上次選錯的選項、複習狀態），可依課篩選、打散重練。
- **🔀 跨課混合複習**（`#mix`）：選課、選來源（全部／沒做過／錯過／今天該複習）、選題數，題目打散出，做完才揭曉是哪一課。
- **儲存**：在 Claude artifact 裡，紀錄存在 db 的 `records/<使用者 id>`（需登入 claude.ai 且分享權限為「參與者 Contributor」以上；擁有者可讀全部紀錄）。沒有登入時存在瀏覽器 localStorage。兩邊會自動合併。
- artifact 需要宣告的 capabilities：`{db:{rules:[{path:"records",read:"owner",write:"owner"},{path:"records/{self}",read:"interact",write:"interact"}]},user:{},downloads:true}`
