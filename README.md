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
