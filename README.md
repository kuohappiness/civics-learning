# 公民學習網（civics-learning）

國中社會公民互動學習網頁：一上 第三篇「公民身分及社群」、二上 第四篇「民主政治的運作」，以電腦瀏覽為主。

## 打開方式
直接用瀏覽器開 `index.html`；或開啟 GitHub Pages（Settings → Pages → 從 main 分支根目錄發布）。

## 資料夾
| 路徑 | 內容 |
|---|---|
| `index.html` | 版面、樣式、載入各課資料 |
| `js/app.js` | 共用程式：課文地圖、導讀、互動工具、情境練習、比較卡、我的弱點 |
| `data/l0N.js` | 每一課一個檔案，呼叫 `CH.push({...})` |
| `data/2a-l0N.js` | 二上各課，格式相同 |
| `docs/` | 課文大綱、考卷分析、架構規劃 |

## 新增一課
1. 複製 `data/l01.js` 改內容（`no`、`map`、`read`、`practice`、`cards`、`sorters`、`home`、`tags`）
2. 在 `index.html` 加一行 `<script src="data/l0N.js"></script>`

### 二上的編號
- `no` 用 21–26（內部編號，不顯示），另外寫 `sem:'2a'`、`ch:1`–`6`（畫面上的章次）。
- 小節 id 用 `s211-1`（第 1 章 1-1 的第一小節）、題目 `p21-1`、比較卡 `d1-…`，不會和一上的紀錄混在一起。
- `tags` 的名稱全站共用，不要重複。`G` 的名詞也是全站共用；如果一上已有同名的詞（例如「參政權」「公民投票」），把這一課自己的解釋寫在 `CH.push` 的 `g` 裡，不要覆蓋 `G`。
- 選舉投票年齡依課本寫 20 歲；修法若通過，要改的地方列在 `data/2a-l06.js` 開頭。

互動工具 `tool` 可用 `'sort'`（分類題，搭配 `sorters`）或 `'tree'`（第 3 章親屬家族樹）。

## 題庫、錯題本與儲存
- **📚 題庫總覽**（`#bank`）：每一課的情境題、做過、錯過、今天要複習、已熟練，一張表看完；可下載／匯入備份檔。
- **📕 錯題本**（`#wrong`）：情境練習第一次選錯的題目永久保留（錯幾次、錯因、上次選錯的選項、複習狀態），可依課篩選、打散重練。
- **🔀 跨課混合複習**（`#mix`）：選課、選來源（全部／沒做過／錯過／今天該複習）、選題數，題目打散出，做完才揭曉是哪一課。
- **儲存**：在 Claude artifact 裡，紀錄存在 db 的 `records/<使用者 id>`（需登入 claude.ai 且分享權限為「參與者 Contributor」以上；擁有者可讀全部紀錄）。沒有登入時存在瀏覽器 localStorage。兩邊會自動合併。
- artifact 需要宣告的 capabilities：`{db:{rules:[{path:"records",read:"owner",write:"owner"},{path:"records/{self}",read:"interact",write:"interact"}]},user:{},downloads:true}`
