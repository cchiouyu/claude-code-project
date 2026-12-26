# 陸陸文具所

網址：https://cchiouyu.github.io/claude-code-project/lulu-shop/

- 用瀏覽器打開只會看到「加到主畫面」的教學（`install.js`），從主畫面打開才會載入遊戲。由 `index.html` 開頭那段判斷，只管 github.io；在本機開直接就能玩。
- 版本號 `V` 自動用網站更新的時間，改檔案時不用動它。
- 新增程式檔：加進 `index.html` 最後的清單就好，離線版會自己帶上。
- 合併最新的 main：`node tools/merge.mjs`。程式一行很長，git 內建的合併很容易整行打架，這個工具會一小段一小段比。
- `.bin` 要壓過再提交：`node tools/pack.mjs`。忘了壓也能玩，只是下載比較久，而且每次更新都要重抓。
- 要存新的進度：把欄位加進 `sim.js` 的 `KEEP`；是數字或清單的話，也加進 `safe.js` 的 `SAVE_NUM`、`SAVE_ARR`，舊存檔才會補上預設值。只在當天有用的放 `D`，營業到一半的紀錄會一起存。
- `img/`：圖示和店徽跟店裡的收銀系統同一套。`icon-mask.png` 給 Android 用（會被切成圓形，所以臉小一點）。
- 模型和光怎麼重做，看 `blender/README.md`。

| 檔案 | 內容 |
| --- | --- |
| `kit.js`、`art.js`、`shop.js`、`room.js` | 幾何工具、貼圖、店面、隔壁房間 |
| `models.js`、`game.js` | 角色、畫面和走路 |
| `audio.js`、`sounds.js` | 音效、客人說話聲、下雨和蟲鳴、音量設定 |
| `music.js` | 配樂：樂器、每一首的譜，和「什麼時候放哪一首」 |
| `sim.js` | 客人、進貨、添購、現在最急的事 |
| `rude.js`、`yell.js`、`kid.js` | 奧客和丟膠帶、罵人、放任小孩的家長 |
| `round2.js` | 第二輪：更難的目標、每天的難度（`hard`）、兩種新奧客、煙火結局、證書 |
| `chore.js` | 每天的雜事：弄髒地板、拖地掃地、滑倒，還有跳舞 |
| `play.js` | 畫面流程和操作 |
| `net.js`、`sw.js` | 抓檔案、存在手機裡、斷線重試、沒網路也能開 |
| `safe.js` | 存檔檢查和備份、營業到一半接著玩、出錯和黑畫面的救援、畫質自動調整 |

配樂和大部分音效都是程式即時算出來的，沒有音檔；`snd/` 只有嚕嚕的叫聲。改旋律看 `music.js` 的 `SONGS`，在主控台打 `Music.force('rain')` 可以固定聽某一首。
