# 新丁粄 AR 示範

純靜態網頁，不需建置，也沒有後端。手機瀏覽器要開相機，網址必須是 HTTPS。

- 電腦快速試玩：在專案根目錄執行 `python -m http.server 8770`，用 Chrome 開 <http://localhost:8770/ar-demo/>，把圖卡放到視訊鏡頭前。
- 手機測試：用手機開 <https://jmw-168.github.io/Mei-Nong-Hakka-Museum-Game/ar-demo/>，允許相機後對準圖卡。
- 圖卡：`marker-card.pdf`，用霧面紙、以實際大小列印。
- 網址加 `?cam=low` 會改用較低的相機解析度（要求 640×480），畫面卡頓時可比較。

## 與主遊戲的關係
本頁是獨立頁面，從遊戲首頁的「AR 體驗」進入，頁面下方的「返回遊戲首頁」可回去。目前只有繁體中文，不跟隨主遊戲的語言設定；也不支援離線開啟。根目錄的 `sw.js` 會略過 `ar-demo/`，避免把這裡的網址換成遊戲首頁；移動資料夾時要一併修改。

## 暫用內容
阿婆與龜紋圖取自森美蘭版遊戲。解說文字依《田野調查報告》撰寫，尚待館方審定。

## 修改程式
原始碼在 `source/`。執行 `npm install` 後執行 `npm run build`，會重新產生 `app.js`。

## 換圖卡
`assets/target.mind` 只認得這張花布圖。換圖後要用 MindAR 的 Image Targets Compiler 重新產生。
